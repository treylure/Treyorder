import gzip,json,struct,os
import numpy as np
# thư mục assets của gói npm ara3d-data 1.4.0 (dữ liệu MakeHuman, CC0)
A=os.path.join(os.environ['NGUON'],'')
def pack(f):
    d=gzip.open(A+f).read();n=struct.unpack('<I',d[4:8])[0];return json.loads(d[8:8+n]),d,8+n
