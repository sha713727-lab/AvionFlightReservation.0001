#!/usr/bin/env python3
"""Regenerates Frontend/src/shared/ui/icons.tsx: static SVG versions of the Lucide icons imported from
'@/shared/ui/icons' anywhere in the public frontend. Run from the repo root after `npm install`."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'Frontend', 'src')
ICONS = os.path.join(ROOT, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons')
TARGET = os.path.join(SRC, 'shared', 'ui', 'icons.tsx')
ALIASES = {'CheckCircle2': 'circle-check', 'Loader2': 'loader-circle', 'XCircle': 'circle-x', 'BarChart3': 'chart-column',
           'HelpCircle': 'circle-question-mark', 'ImageIcon': 'image', 'Globe2': 'earth'}

def kebab(name):
    return ALIASES.get(name) or re.sub(r'(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Za-z])(?=[0-9])', '-', name).lower()

names = set()
for folder, _, files in os.walk(SRC):
    for file in files:
        if file.endswith('.tsx') and os.path.join(folder, file) != TARGET:
            for match in re.finditer(r"import \{([^}]+)\} from '@/shared/ui/icons'", open(os.path.join(folder, file)).read()):
                names.update(n.strip() for n in match.group(1).split(',') if n.strip() and n.strip() != 'type IconProps')

header = open(TARGET).read().split('export const ')[0]
lines = [header.rstrip('\n'), '']
for name in sorted(names):
    path = os.path.join(ICONS, kebab(name) + '.mjs')
    if not os.path.exists(path):
        sys.exit(f'Unknown Lucide icon: {name} ({kebab(name)})')
    elements = []
    for tag, attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]', open(path).read(), re.S):
        pairs = ' '.join(f'{k}="{v}"' for k, v in re.findall(r'(\w+):\s*"([^"]*)"', attrs) if k != 'key')
        elements.append(f'<{tag} {pairs} />')
    lines.append(f"export const {name} = (props: IconProps) => <Svg {{...props}}>{''.join(elements)}</Svg>")
open(TARGET, 'w').write('\n'.join(lines) + '\n')
print(f'Wrote {len(names)} icons to {os.path.relpath(TARGET, ROOT)}')
