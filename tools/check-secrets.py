"""Report paths only. Run in a checkout, or scan reachable history with --history."""
import pathlib, re, subprocess, sys
def git(*args):
    return subprocess.check_output(["git", *args])
seen=set()
bad=set()
pattern=re.compile(rb'''(?:storePassword|keyPassword)\s+["'][^"']+["']|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35}''')
for rev in (git("rev-list","--all").decode().splitlines() if "--history" in sys.argv else [None]):
    records=git("ls-tree","-rz",rev) if rev else git("ls-files","-sz")
    for record in records.split(b"\0"):
        if not record: continue
        meta,path=record.split(b"\t",1)
        path=path.decode()
        oid=meta.split()[2 if rev else 1].decode()
        if (path,oid) in seen: continue
        seen.add((path,oid))
        if pathlib.Path(path).name in ("keystore.properties","local.properties",".env") or path.endswith((".jks",".keystore",".p12")):
            bad.add((path,"private configuration or signing asset"))
        if path.endswith((".java",".gradle",".properties",".js",".yml",".json",".html",".xml")) and pattern.search(git("cat-file","blob",oid)):
            bad.add((path,"credential pattern"))
for item in sorted(bad): print(*item,sep=": ")
sys.exit(bool(bad))
