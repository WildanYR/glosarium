import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const buildDir = join(process.cwd(), 'build')

await mkdir(buildDir, { recursive: true })
await writeFile(
  join(buildDir, 'package.json'),
  `${JSON.stringify({
    private: true,
    type: 'commonjs',
  }, null, 2)}\n`,
)
