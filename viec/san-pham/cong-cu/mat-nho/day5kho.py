from so import *
BO=set(json.load(open('boma.json')))
class Gop:
    def __init__(s,*t):
        s.k=[Kho(x) for x in t];s.o=[(a,i) for a,k in enumerate(s.k) for i in range(len(k)) if k.M[i][0] not in BO or t[a]!='hoc'];s.M=[s.k[a].M[i] for a,i in s.o]
    def __len__(s):return len(s.o)
    def anh(s,i):a,j=s.o[i];return s.k[a].anh(j)
    def hop(s,i):return s.M[i][3]
def khohoc():
    H=Gop('hoc','cu_','wit');Y=torch.tensor([ix[m[1]] for m in H.M]);loai=np.array([m[2] for m in H.M]);n=torch.bincount(Y,minlength=321).float();p=n[Y].clamp(max=900).sqrt()/n[Y];return H,Y,(p*torch.tensor(np.where(loai=='anh',.7,1.))).double()
