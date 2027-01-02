# xem thử: đắp từng món lên ảnh gốc
import json,sys;from PIL import Image
RA=__import__('os').path.abspath(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../chot/nguoi-that')+'/';K=json.load(open(RA+'mac.json'));TT=['vay','giay-xanh','quan-kaki','quan-hong','dong-ho','khoac','balo','kinh','non','tui']
def dap(g,mon):
    n=Image.open(RA+g+'-1.webp').convert('RGBA');c=Image.new('RGBA',(n.width+200,n.height+40));c.paste(n,(100,40))
    for t in TT:
        if t not in mon or t not in K[g]:continue
        l=K[g][t];p=(100+l['x'],40+l['y'])
        if 'xoa' in l:
            x=Image.open(RA+l['xoa']).convert('RGBA').getchannel('A');al=c.getchannel('A');from PIL import ImageChops
            z=Image.new('L',c.size);z.paste(x,p);c.putalpha(ImageChops.multiply(al,ImageChops.invert(z)))
        q=Image.new('RGBA',c.size);q.paste(Image.open(RA+l['anh']).convert('RGBA'),p);c=Image.alpha_composite(c,q)
    b=Image.new('RGBA',c.size,(214,226,221,255));return Image.alpha_composite(b,c).convert('RGB')
bo=[x.split(':') for x in sys.argv[2:]];I=[dap(g,m.split(',')) for g,m in bo];o=Image.new('RGB',(sum(i.width for i in I),max(i.height for i in I)));x=0
for i in I:o.paste(i,(x,0));x+=i.width
o.save(sys.argv[1])
