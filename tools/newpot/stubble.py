# short beard: darker skin, not a shell. Full along the jaw, chin and upper lip, clean on the cheeks
ey=EC['l'][1];LP_=P[lv>.5];my=LP_[:,1].mean();mw=np.ptp(LP_[:,0])/2;U_=ey-my;hd=S[u][:,bid('head')]>.35;f=np.degrees(np.arctan2(np.abs(P[:,0]),-(P[:,2]+.035)));fr=P[hd&(np.abs(P[:,0])<.02)&(P[:,2]<-.10)&(P[:,1]<my)];cy=fr[:,1].min();x=np.abs(P[:,0]);y=P[:,1];I=np.interp;STUB=dict(my=float(my),mw=float(mw),cy=float(cy),ey=float(ey),U=float(U_));print('beard: eye',ey.round(3),'mouth',my.round(3),mw.round(3),'chin',cy.round(3))
up=I(f,[0,7,16,26,34,48,62,72,78,84],[my+.30*U_,my+.31*U_,my+.30*U_,my+.16*U_,my+.02*U_,my+.02*U_,my+.22*U_,my+.55*U_,ey-.008,ey+.03])-y
lo=y-I(f,[0,30,60,85],[cy-.040,cy-.034,my-.95*U_,my-.45*U_]);bk=np.radians(I(y,[my,my+.35*U_,ey],[95,88,84])-f)*.09;e_=(np.hypot(x/(mw*1.02),(y-my+.0015)/(.15*U_))-1)*.15*U_
m_=np.minimum.reduce([up/.014,lo/.030,bk/.014,e_/.006]);m_=np.clip(m_,0,1)*hd
import scipy.sparse as sp1
_t=ix[T];_e=np.vstack([_t[:,[0,1]],_t[:,[1,2]],_t[:,[2,0]]]);_A1=sp1.coo_matrix((np.ones(len(_e)*2),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(len(P),)*2).tocsr();_A1.data[:]=1;_A1=sp1.diags(1/np.maximum(np.asarray(_A1.sum(1)).ravel(),1))@_A1
for _ in range(5):m_=m_+(_A1@m_-m_)*.5
m_=m_*(1-np.clip(lv*3,0,1));col=col*(1-m_[:,None]*.9)+m_[:,None]*.9*np.array([.60,.52,.49])
