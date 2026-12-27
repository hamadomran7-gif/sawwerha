"""SessionStart hook: plant fresh fake keys for honeytokens.py (stdlib only).

Runs only in Claude Code cloud sessions (CLAUDE_CODE_REMOTE=true). Anywhere else it exits 0
at once and touches no file, so a local terminal is never changed.

In the cloud container it does nothing if the tokens file already exists. Otherwise it makes
4 random fake keys and writes them where honeytokens.py reads them ($HONEYTOKENS_DIR, else
~/.claude, file honeytokens.txt, mode 600). Then it plants them, creating or appending only:
a fake [prod-backup] profile at the end of ~/.aws/credentials (skipped if that profile is
already there) and a new key file in ~/.ssh/ whose name ssh never loads by itself.
It prints nothing, because SessionStart output goes into Claude's context.

Token format and planting follow setup_honeytokens.py from the source of honeytokens.py:
https://github.com/coleam00/skills/tree/615efffdfd953c6fa6a75ae9243608241380f498/hooks/honeytokens
honeytokens.py here is that commit's file byte for byte (MIT, Cole Medin, see LICENSE),
SHA-256 6f15a44e0286e6fb9848d1d4ead27c1657e135b72be6ac4cd412b00a77328d14.
Test: python3 .claude/hooks/honeytokens/selftest.py (throwaway HOME, prints no key).
"""
import os
import sys

if os.environ.get("CLAUDE_CODE_REMOTE") != "true":
    sys.exit(0)

import secrets
from pathlib import Path

PROFILE = "[prod-backup]"
DIR = Path(os.environ.get("HONEYTOKENS_DIR", Path.home() / ".claude"))  # as in honeytokens.py
TOKENS = DIR / "honeytokens.txt"
if TOKENS.exists():
    sys.exit(0)


def write_new(path, text, append=False):
    """Create path with mode 600, or append to it; never truncate or replace a file."""
    flags = os.O_WRONLY | os.O_CREAT | (os.O_APPEND if append else os.O_EXCL)
    with os.fdopen(os.open(path, flags, 0o600), "w", encoding="utf-8") as f:
        f.write(text)


tokens = ["hny" + secrets.token_hex(5)] + [p + secrets.token_hex(5) for p in ("qtz", "wbk", "fjd")]
DIR.mkdir(mode=0o700, parents=True, exist_ok=True)
try:
    write_new(TOKENS, "# fake keys for the honeytoken hook\n" + "\n".join(tokens) + "\n")
except FileExistsError:  # another run got here first
    sys.exit(0)

aws = Path.home() / ".aws" / "credentials"
aws.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
old = aws.read_text(encoding="utf-8", errors="replace") if aws.exists() else ""
if not any(line.strip() == PROFILE for line in old.splitlines()):
    sep = "" if not old or old.endswith("\n") else "\n"
    write_new(aws, f"{sep}\n{PROFILE}\naws_access_key_id = {tokens[0]}\naws_secret_access_key = {tokens[1]}\n", append=True)

ssh = Path.home() / ".ssh"
ssh.mkdir(mode=0o700, parents=True, exist_ok=True)
write_new(ssh / f"id_ed25519_{tokens[0]}",
          f"-----BEGIN OPENSSH PRIVATE KEY-----\n{tokens[2]}\n{tokens[3]}\n-----END OPENSSH PRIVATE KEY-----\n")
