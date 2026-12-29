"""Make imported content immune to WordPress adding backslashes before quotes.
The pages must contain no ' " or \\ at all:
- Custom HTML pages: CSS moves inside the base64 payload, attributes are unquoted, and the loader uses backticks.
- Planning pages (native blocks): attributes are unquoted, block comments carry no JSON, and text quotes become entities.
- Titles: ASCII quotes become typographic quotes.
Usage: python3 quotefree.py <dir-or-file> ...   (rewrites .xml and .html files in place)"""
import re, sys, os, base64, glob, json

LOADER = ('<script>(function(){var b=atob(`%s`);var u=new Uint8Array(b.length);'
          'for(var i=0;i!==b.length;i++){u[i]=b.charCodeAt(i);}'
          '(new Function(new TextDecoder(`utf-8`).decode(u)))();})();</script>')
CSSINJ = ('(function(){var sc=document.currentScript;var r=sc?sc.parentNode:document.querySelector(".y2l");'
          'if(r&&!r.querySelector("style.y2css")){var st=document.createElement("style");st.className="y2css";'
          'st.textContent=%s;r.insertBefore(st,r.firstChild);}})();\n')

def text_quotes(s):
    return s.replace('\\', '&#92;').replace('"', '&quot;').replace("'", '&#39;')

def title_fix(t):
    t = re.sub(r'"([^"]*)"', '“\\1”', t)
    return t.replace("'", '’').replace('"', '”').replace('\\', '/')

SNIP = re.compile(r'<div class="y2l" lang="en"><style>(.*?)</style><div class="y2-app"><h1>(.*?)</h1><p>(.*?)</p></div>'
                  r'<script>\(function\(\)\{var b=atob\("([A-Za-z0-9+/=]+)"\);.*?</script></div>', re.S)

def fix_snippet(c):
    def rep(m):
        css, h1, p, b64 = m.groups()
        blob = base64.b64decode(b64).decode('utf-8')
        blob = (CSSINJ % json.dumps(css)) + blob
        nb = base64.b64encode(blob.encode('utf-8')).decode()
        return ('<div class=y2l lang=en><div class=y2-app><h1>' + text_quotes(h1) + '</h1><p>' + text_quotes(p) +
                '</p></div>' + (LOADER % nb) + '</div>')
    c2, n = SNIP.subn(rep, c)
    if n != 1:
        raise ValueError('snippet not found (%d)' % n)
    # the leading HTML comment may hold a title with quotes
    c2 = re.sub(r'<!--(.*?)-->', lambda m: '<!--' + m.group(1).replace('"', '').replace("'", '’').replace('\\', '') + '-->', c2, flags=re.S)
    return c2

ATTR = re.compile(r'(\s[a-zA-Z_:-]+)="([^"\s\'<>`]+)"')

def fix_blocks(c):
    # level-3 headings carry JSON; turn them into bold paragraphs
    c = re.sub(r'<!-- wp:heading \{"level":3\} -->\n<h3 class="wp-block-heading">(.*?)</h3>\n<!-- /wp:heading -->',
               r'<!-- wp:paragraph -->\n<p><strong>\1</strong></p>\n<!-- /wp:paragraph -->', c, flags=re.S)
    c = c.replace('<!-- wp:table {"className":"is-style-stripes"} -->', '<!-- wp:table -->')
    c = c.replace('<figure class="wp-block-table is-style-stripes">', '<figure class="wp-block-table">')
    if re.search(r'<!-- wp:[a-z/-]+ \{', c):
        raise ValueError('block comment with JSON attributes left: ' + re.search(r'<!-- wp:[a-z/-]+ \{[^>]*', c).group(0))
    # split into tags and text
    out = []
    for part in re.split(r'(<!--.*?-->|<[^>]+>)', c, flags=re.S):
        if part.startswith('<!--'):
            out.append(part)
        elif part.startswith('<'):
            t = ATTR.sub(lambda a: a.group(1) + '=' + re.sub(r'&(?!amp;)', '&amp;', a.group(2)), part)
            if '"' in t or "'" in t or '\\' in t:
                raise ValueError('quoted attribute left: ' + t[:120])
            out.append(t)
        else:
            out.append(text_quotes(part))
    return ''.join(out)

def fix_content(c):
    if 'atob("' in c:
        return fix_snippet(c)
    if 'class=y2l' in c and 'atob(`' in c:
        return c  # already done
    return fix_blocks(c)

def check(c, where):
    for ch in ['"', "'", '\\']:
        if ch in c:
            i = c.index(ch)
            raise ValueError('%s still contains %r near: %s' % (where, ch, c[max(0, i - 60):i + 60]))

def fix_xml(path):
    x = open(path, encoding='utf-8').read()
    def item(m):
        it = m.group(0)
        it = re.sub(r'<title>(.*?)</title>', lambda t: '<title>' + title_fix(t.group(1)) + '</title>', it, count=1, flags=re.S)
        def cont(cm):
            body = fix_content(cm.group(1))
            check(body, path)
            return '<content:encoded><![CDATA[' + body + ']]></content:encoded>'
        it = re.sub(r'<content:encoded><!\[CDATA\[(.*?)\]\]></content:encoded>', cont, it, count=1, flags=re.S)
        for cd in re.findall(r'<!\[CDATA\[(.*?)\]\]>', it, re.S):
            check(cd, path + ' (cdata)')
        return it
    x2, n = re.subn(r'<item>.*?</item>', item, x, flags=re.S)
    open(path, 'w', encoding='utf-8').write(x2)
    return n

def fix_html(path):
    c = open(path, encoding='utf-8').read()
    if 'atob("' in c:
        c = fix_snippet(c)
    elif 'wp:paragraph' in c or 'wp:heading' in c:
        c = fix_blocks(c)
    check(c.split('-->', 1)[1] if c.startswith('<!--') else c, path)
    open(path, 'w', encoding='utf-8').write(c)

if __name__ == '__main__':
    nx = nh = 0
    for a in sys.argv[1:]:
        files = [a] if os.path.isfile(a) else glob.glob(a + '/**/*', recursive=True)
        for f in files:
            if f.endswith('.xml'):
                nx += fix_xml(f)
            elif f.endswith('.html'):
                fix_html(f); nh += 1
    print('items', nx, 'html files', nh)
