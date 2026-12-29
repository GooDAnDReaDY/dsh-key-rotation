import { spawn } from 'node:child_process'
import { existsSync, readFileSync, rmSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bestEffort, noteSuppressed } from './best-effort.js'

/**
 * Host-side one-click updater for a DSH Web plugin.
 *
 * Mount from apply():
 *
 * registerPluginUpdater(ctx, {
 *   endpoint: '/dsh-key-rotation/update',
 *   packageName: '@goodandready/dsh-key-rotation',
 *   manifestUrl: new URL('../package.json', import.meta.url),
 * })
 *
 * GET returns status. POST is accepted only from the local same-origin UI and
 * installs the exact registry version through the normal DSH CLI.
 */

const UPDATE_HEADER = 'x-dsh-plugin-update'
const UPDATE_TIMEOUT_MS = 10 * 60_000
const VERSION_CACHE_MS = 5 * 60_000
let latestCache

function header(request, name) {
  const value = request.headers?.[name]
  return Array.isArray(value) ? value[0] : value
}

function isLoopback(value) {
  const address = value?.toLowerCase().replace(/^\[|\]$/g, '')
  return address === 'localhost' || address === 'localhost.' || address === '::1'
    || address?.startsWith('127.') === true
    || address?.startsWith('::ffff:127.') === true
}

function ownerPeer(peer) { return Boolean(peer) && peer.principal?.kind === 'owner' }

function hasNonLoopbackForwarding(request) {
  for (const name of ['x-forwarded-for', 'x-real-ip']) {
    const raw = header(request, name)
    if (raw === undefined) continue
    const parts = String(raw).split(',').map((part) => part.trim()).filter(Boolean)
    if (parts.some((part) => !isLoopback(part))) return true
  }
  return false
}

function isLoopbackHost(host) {
  if (typeof host !== 'string' || host === '') return false
  try {
    const url = new URL(`http://${host}`)
    return isLoopback(url.hostname)
  } catch {
    return false
  }
}

export function isTrustedUpdateReadRequest(request, peer = undefined) {
  if (header(request, UPDATE_HEADER) !== '1') return false
  if (!isLoopback(request.socket?.remoteAddress)) return false
  if (peer !== undefined) return ownerPeer(peer)
  const site = header(request, 'sec-fetch-site')
  if (site !== undefined && site !== 'same-origin' && site !== 'none') return false
  if (hasNonLoopbackForwarding(request)) return false
  const host = header(request, 'host')
  if (!isLoopbackHost(host)) return false
  const origin = header(request, 'origin')
  if (origin === undefined) return true
  try {
    const url = new URL(origin)
    return (url.protocol === 'http:' || url.protocol === 'https:')
      && isLoopback(url.hostname) && url.host === host
  } catch {
    return false
  }
}

export function isTrustedUpdateRequest(request, peer = undefined) {
  if (header(request, UPDATE_HEADER) !== '1') return false
  if (!isLoopback(request.socket?.remoteAddress)) return false
  if (peer !== undefined) return ownerPeer(peer)
  const site = header(request, 'sec-fetch-site')
  if (site !== undefined && site !== 'same-origin') return false
  if (hasNonLoopbackForwarding(request)) return false
  const origin = header(request, 'origin')
  const host = header(request, 'host')
  if (origin === undefined || host === undefined) return false
  try {
    const url = new URL(origin)
    return (url.protocol === 'http:' || url.protocol === 'https:')
      && isLoopback(url.hostname) && url.host === host
  } catch {
    return false
  }
}

function validProfileName(value) {
  return typeof value === 'string' && value !== '' && value !== '.' && value !== '..'
    && !value.includes('/') && !value.includes('\\') && !/[\0-\x1f\x7f]/.test(value)
}

function profileNameFromArgv(argv) {
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index]
    if (item === '--profile' || item === '-p') return argv[index + 1]
    if (typeof item === 'string' && item.startsWith('--profile=')) return item.slice('--profile='.length)
  }
  return undefined
}

function findDshCliEntry() {
  const entry = process.argv[1]
  if (typeof entry !== 'string' || entry === '') return undefined
  if (!existsSync(entry)) return undefined
  for (let directory = dirname(entry); ; directory = dirname(directory)) {
    const manifestPath = resolve(directory, 'package.json')
    if (existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
        const bin = typeof manifest.bin === 'string'
          ? manifest.bin
          : typeof manifest.bin === 'object' && manifest.bin !== null
            ? manifest.bin.dsh
            : undefined
        if (manifest.name === '@deepseek-ai/dsh' && typeof bin === 'string'
          && !isAbsolute(bin) && resolve(directory, bin) === resolve(entry)) return entry
      } catch (err) {
        noteSuppressed('lib/plugin-updater.js:cli-manifest', err)
        // Continue searching parent package directories.
      }
    }
    const parent = dirname(directory)
    if (parent === directory) return undefined
  }
}

function runtime() {
  return resolveUpdaterRuntime(process.env, process.argv)
}

export function resolveDshHome(env = process.env) {
  const home = typeof env?.DSH_HOME === 'string' ? env.DSH_HOME.trim() : ''
  return home !== '' ? resolve(home) : resolve(homedir(), '.dsh')
}

/**
 * Resolve the profile directory and name using the same rule as the DSH core:
 * DSH_HOME (or ~/.dsh) followed by profiles/<name>. An explicit DSH_PROFILE_DIR
 * wins, but a selected profile name that disagrees with the directory basename is
 * a conflict and disables automatic installation.
 */
export function resolveUpdaterRuntime(env = process.env, argv = process.argv, cliEntry = findDshCliEntry()) {
  const explicit = typeof env?.DSH_PROFILE_DIR === 'string' ? env.DSH_PROFILE_DIR.trim() : ''
  const selected = profileNameFromArgv(argv)
  const selectedProfile = validProfileName(selected) ? selected : undefined
  let profileName
  let profileDir
  let dshHome
  let conflict = false
  if (explicit !== '') {
    profileDir = resolve(explicit)
    const fromDir = validProfileName(basename(profileDir)) ? basename(profileDir) : undefined
    if (selectedProfile !== undefined && selectedProfile !== fromDir) conflict = true
    profileName = selectedProfile ?? fromDir ?? 'web'
  } else {
    dshHome = resolveDshHome(env)
    profileName = selectedProfile ?? 'web'
    profileDir = resolve(dshHome, 'profiles', profileName)
  }
  const entry = conflict ? undefined : cliEntry
  const target = { profileName, profileDir }
  if (dshHome !== undefined) target.dshHome = dshHome
  if (conflict) target.conflict = true
  return entry === undefined ? target : { ...target, cliEntry: entry }
}

function parseSemver(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(value)
  if (match === null) return undefined
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4]?.split('.') ?? [],
  }
}

function comparePrerelease(left, right) {
  if (left.length === 0 || right.length === 0) return left.length === right.length ? 0 : left.length === 0 ? 1 : -1
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    const a = left[index]
    const b = right[index]
    if (a === undefined || b === undefined) return a === b ? 0 : a === undefined ? -1 : 1
    if (a === b) continue
    const aNumeric = /^\d+$/.test(a)
    const bNumeric = /^\d+$/.test(b)
    if (aNumeric && bNumeric) {
      const aNumber = BigInt(a)
      const bNumber = BigInt(b)
      if (aNumber !== bNumber) return aNumber > bNumber ? 1 : -1
      continue
    }
    if (aNumeric !== bNumeric) return aNumeric ? -1 : 1
    return a > b ? 1 : -1
  }
  return 0
}

function isNewerVersion(currentValue, candidateValue) {
  const current = parseSemver(currentValue)
  const candidate = parseSemver(candidateValue)
  if (current === undefined || candidate === undefined) return false
  for (let index = 0; index < 3; index += 1) {
    if (candidate.core[index] !== current.core[index]) return candidate.core[index] > current.core[index]
  }
  return comparePrerelease(candidate.prerelease, current.prerelease) > 0
}

async function latestVersion(packageName, registry) {
  if (latestCache?.packageName === packageName && latestCache.registry === registry && Date.now() < latestCache.expiresAt) return latestCache.version
  try {
    const response = await fetch(`${registry.replace(/\/$/, '')}/${encodeURIComponent(packageName)}/latest`, {
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) return undefined
    const value = await response.json()
    if (typeof value.version !== 'string' || value.version === '') return undefined
    latestCache = { packageName, registry, version: value.version, expiresAt: Date.now() + VERSION_CACHE_MS }
    return value.version
  } catch {
    return undefined
  }
}

async function currentVersion(manifestUrl) {
  const value = JSON.parse(await readFile(manifestUrl, 'utf8'))
  if (typeof value.version !== 'string' || value.version === '') throw new Error('Cannot read current plugin version.')
  return value.version
}

async function status(options, target) {
  const current = await currentVersion(options.manifestUrl)
  const latest = await latestVersion(options.packageName, options.registry ?? 'https://registry.npmjs.org')
  return {
    packageName: options.packageName,
    currentVersion: current,
    ...(latest === undefined ? {} : { latestVersion: latest }),
    latestCheckFailed: latest === undefined,
    updateAvailable: latest !== undefined && isNewerVersion(current, latest),
    profileName: target.profileName,
    canAutoUpdate: target.cliEntry !== undefined && !target.conflict,
    ...(target.conflict ? { profileConflict: true } : {}),
  }
}

export const PACKAGE_SPEC_PATTERN = /^(@[a-z0-9~][a-z0-9_.~-]*\/)?[a-z0-9~][a-z0-9_.~-]*(@[0-9a-zA-Z_.~+-]+)?$/i

export function isValidPackageSpec(packageSpec) {
  return typeof packageSpec === 'string' && PACKAGE_SPEC_PATTERN.test(packageSpec)
}

export function readLockPid(lockPath, logger) {
  try {
    if (!existsSync(lockPath)) return undefined
    const stat = statSync(lockPath)
    if (stat.isDirectory()) return undefined
    const content = readFileSync(lockPath, 'utf8').trim()
    if (!content) return undefined
    const parsed = bestEffort('readLockPid-json', () => JSON.parse(content), logger)
    if (parsed && typeof parsed.pid === 'number') return parsed.pid
    const num = parseInt(content, 10)
    if (!isNaN(num) && num > 0) return num
    const match = /\b(\d{1,8})\b/.exec(content)
    if (match) return Number(match[1])
    return undefined
  } catch {
    return undefined
  }
}

export function isPidAlive(pid) {
  if (typeof pid !== 'number' || isNaN(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    return err?.code === 'EPERM'
  }
}

export function checkAndCleanLock(profileDir, childPid, logger) {
  const lockPath = resolve(profileDir, 'package.json.lock')
  if (!existsSync(lockPath)) return { locked: false }
  const pid = readLockPid(lockPath, logger)
  if (pid !== undefined) {
    if (isPidAlive(pid)) {
      if (childPid !== undefined && pid === childPid) {
        try {
          rmSync(lockPath, { recursive: true, force: true })
          return { locked: false, cleaned: true }
        } catch {
          return { locked: true, pid }
        }
      }
      return { locked: true, pid }
    }
    // PID is dead, remove stale lock
    try {
      rmSync(lockPath, { recursive: true, force: true })
      return { locked: false, cleaned: true }
    } catch {
      return { locked: true, pid }
    }
  }
  // Unknown or empty lockfile format
  if (childPid !== undefined) {
    const cleaned = bestEffort('clean-unknown-lock', () => {
      rmSync(lockPath, { recursive: true, force: true })
      return true
    }, logger)
    if (cleaned) {
      return { locked: false, cleaned: true }
    }
  }
  return { locked: true }
}

export async function installExact(target, packageSpec, options = {}) {
  if (target.conflict) {
    const error = new Error('Profile directory does not match the selected profile name.')
    error.status = 409
    error.code = 'EPROFILECONFLICT'
    throw error
  }
  if (target.cliEntry === undefined) throw new Error('Automatic update is unavailable in this runtime.')
  if (!isValidPackageSpec(packageSpec)) throw new Error(`Invalid package spec: ${packageSpec}`)
  
  const lockStatus = checkAndCleanLock(target.profileDir)
  if (lockStatus.locked) {
    const error = new Error('Another plugin installation is currently in progress.')
    error.status = 409
    error.code = 'ELOCKED'
    throw error
  }

  const childEnv = { ...process.env, NO_COLOR: '1' }
  if (typeof target.dshHome === 'string' && target.dshHome !== '') childEnv.DSH_HOME = target.dshHome
  if (typeof childEnv.DSH_PROFILE_DIR === 'string' && childEnv.DSH_PROFILE_DIR.trim() === '') delete childEnv.DSH_PROFILE_DIR

  await new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [
      target.cliEntry, 'plugin', '--profile', target.profileName, 'add',
      packageSpec,
      `--registry=${options.registry ?? 'https://registry.npmjs.org/'}`,
    ], {
      cwd: target.profileDir,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: childEnv,
    })
    let detail = ''
    child.stdout?.on('data', chunk => { detail = (detail + String(chunk)).slice(-4_000) })
    child.stderr?.on('data', chunk => { detail = (detail + String(chunk)).slice(-4_000) })
    let timedOut = false
    const timeoutMs = options.timeoutMs ?? UPDATE_TIMEOUT_MS
    const timer = setTimeout(() => {
      timedOut = true
      bestEffort('timeout-sigterm', () => child.kill('SIGTERM'), options.logger)
      setTimeout(() => {
        bestEffort('timeout-sigkill', () => child.kill('SIGKILL'), options.logger)
        checkAndCleanLock(target.profileDir, child.pid, options.logger)
      }, 500).unref?.()
      reject(new Error('Update timed out; use the normal DSH update flow.'))
    }, timeoutMs)
    child.once('error', error => { clearTimeout(timer); reject(error) })
    child.once('exit', (code, signal) => {
      clearTimeout(timer)
      if (timedOut) {
        checkAndCleanLock(target.profileDir, child.pid)
        return
      }
      if (code === 0) resolvePromise()
      else reject(new Error(detail.trim() || `Update exited with code ${String(code)}.`))
    })
  })
}

function json(response, statusCode, value) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(value))
}

export function registerPluginUpdater(ctx, options) {
  let installing = false
  const viaOwn = ctx && Object.prototype.hasOwnProperty.call(ctx, 'webServer') && typeof ctx.webServer?.register === 'function' ? ctx.webServer : undefined
  const viaGet = typeof ctx?.get === 'function' ? ctx.get('webServer') : undefined
  const ws = viaOwn ?? (typeof viaGet?.register === 'function' ? viaGet : undefined) ?? ctx?.webServer
  return ws.register({
    kind: 'exact',
    path: options.endpoint,
    handler: async (request, response, peer) => {
      try {
        const target = runtime()
        if (request.method === 'GET' || request.method === 'HEAD') {
          if (!isTrustedUpdateReadRequest(request, peer)) {
            json(response, 403, { error: 'Rejected non-local or cross-origin update request.' })
            return
          }
          const payload = await status(options, target)
          response.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          })
          response.end(request.method === 'HEAD' ? undefined : JSON.stringify(payload))
          return
        }
        if (request.method !== 'POST') {
          response.writeHead(405, { allow: 'GET, HEAD, POST' })
          response.end()
          return
        }
        if (!isTrustedUpdateRequest(request, peer)) {
          json(response, 403, { error: 'Rejected non-local or cross-origin update request.' })
          return
        }
        if (target.conflict) {
          json(response, 409, { error: 'Profile directory does not match the selected profile name; automatic update is disabled.' })
          return
        }
        if (installing) {
          json(response, 409, { error: 'This plugin is already updating.' })
          return
        }
        const profileLock = checkAndCleanLock(target.profileDir)
        if (profileLock.locked) {
          json(response, 409, { error: 'Another plugin installation is currently in progress in this profile.' })
          return
        }
        installing = true
        try {
          const before = await status(options, target)
          if (before.latestVersion === undefined) {
            json(response, 503, { error: 'The latest version is temporarily unavailable.' })
            return
          }
          if (!before.updateAvailable) {
            json(response, 200, before)
            return
          }
          await installExact(target, `${options.packageName}@${before.latestVersion}`, options)
          json(response, 200, {
            ...before,
            updatedVersion: before.latestVersion,
            restartRequired: true,
          })
        } finally {
          installing = false
        }
      } catch (error) {
        if (error?.status === 409 || error?.code === 'ELOCKED') {
          json(response, 409, { error: error.message || 'Another plugin installation is currently in progress.' })
          return
        }
        ctx.logger?.warn?.(`plugin updater failed: ${String(error)}`)
        json(response, 503, { error: 'Plugin update failed; see server logs.' })
      }
    },
  })
}
