import { readFile, readdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const build = new URL('../dist-offline/', import.meta.url)
const mediaDirectory = new URL('../public/media/', import.meta.url)
const media = Object.fromEntries(await Promise.all((await readdir(mediaDirectory)).map(async name => {
  const bytes = await readFile(new URL(name, mediaDirectory))
  const type = name.endsWith('.jpg') ? 'image/jpeg' : 'video/mp4'
  return [name, `data:${type};base64,${bytes.toString('base64')}`]
})))

let document = await readFile(new URL('index.html', build), 'utf8')
const scriptTag = /<script\b[^>]*src="([^"]+)"[^>]*><\/script>/
const stylesheetTag = /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/
const script = await readFile(new URL(document.match(scriptTag)[1], build), 'utf8')
const styles = await readFile(new URL(document.match(stylesheetTag)[1], build), 'utf8')
const escapeScript = value => value.replace(/<\/script/gi, '<\\/script')

document = document
  .replace(scriptTag, () => `<script>window.captionOpsMedia=${JSON.stringify(media)}</script><script type="module">${escapeScript(script)}</script>`)
  .replace(stylesheetTag, () => `<style>${styles}</style>`)
await writeFile(resolve(process.argv[2] ?? 'CaptionOps-Demo.html'), document)
