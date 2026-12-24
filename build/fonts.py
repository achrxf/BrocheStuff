# Inter for the new print design: full weights, cut to the letters a tool sheet needs, digits all the same width
from fontTools.ttLib import TTFont,newTable
from fontTools import subset
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
import base64,json,io
U=list(range(0x20,0x7f))+list(range(0xa0,0x180))+[ord(c) for c in 'ẞ–—‘’“”„•…‹›€™←↑→↓≈≠≤≥−√∞∠⌀Ωµμ✓△×']
out={}
for name,w in [("Inter4","Regular"),("Inter5","Medium"),("Inter6","SemiBold"),("Inter7","Bold"),("InterD","../inter/InterDisplay-Bold")]:
    p=f"/usr/share/fonts/opentype/inter/Inter-{w}.otf" if name!="InterD" else "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
    f=TTFont(p)
    # digits: the tabular forms become the normal ones
    sub={}
    for fr in f['GSUB'].table.FeatureList.FeatureRecord:
        if fr.FeatureTag=='tnum':
            for li in fr.Feature.LookupListIndex:
                for st in f['GSUB'].table.LookupList.Lookup[li].SubTable:
                    st=getattr(st,'ExtSubTable',st)
                    if hasattr(st,'mapping'):sub.update(st.mapping)
    for t in f['cmap'].tables:
        for c in list(t.cmap):
            if chr(c) in '0123456789' and t.cmap[c] in sub:t.cmap[c]=sub[t.cmap[c]]
    o=subset.Options();o.layout_features=[];o.name_IDs=[1,2,4,6];o.notdef_outline=True;o.glyph_names=False;o.hinting=False
    s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f)
    # CFF -> TrueType outlines
    gs=f.getGlyphSet();order=f.getGlyphOrder();gl={}
    for g in order:
        pen=TTGlyphPen(gs);gs[g].draw(Cu2QuPen(pen,1.0,reverse_direction=True));gl[g]=pen.glyph()
    f['loca']=newTable('loca');gt=f['glyf']=newTable('glyf');gt.glyphOrder=order;gt.glyphs=gl
    m=f['maxp'];m.tableVersion=0x00010000
    for k,v in dict(maxZones=1,maxTwilightPoints=0,maxStorage=0,maxFunctionDefs=0,maxInstructionDefs=0,maxStackElements=0,maxSizeOfInstructions=0,maxComponentElements=0,maxPoints=0,maxContours=0,maxCompositePoints=0,maxCompositeContours=0,maxComponentDepth=0).items():setattr(m,k,v)
    f['post'].formatType=2.0;f['post'].extraNames=[];f['post'].mapping={}
    for t in ('CFF ','VORG','GSUB','GPOS','GDEF','DSIG'):
        if t in f:del f[t]
    f.sfntVersion="\x00\x01\x00\x00"
    b=io.BytesIO();f.save(b);out[name]=base64.b64encode(b.getvalue()).decode();print(name,len(b.getvalue()),[chr(c) for c in U if c not in f.getBestCmap()][:20])
open('src/lib/fonts-new.js','w').write('Object.assign(FONTS_NEW,'+json.dumps(out)+');\n')
import shutil;shutil.copy('/home/claude/w/tools/node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2','src/assets/inter-ui.woff2')
