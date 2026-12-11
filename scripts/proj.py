import math

def cam_basis(pos, target):
    f = [target[i]-pos[i] for i in range(3)]
    fl = math.sqrt(sum(x*x for x in f))
    f = [x/fl for x in f]
    up = [0,1,0]
    r = [f[1]*up[2]-f[2]*up[1], f[2]*up[0]-f[0]*up[2], f[0]*up[1]-f[1]*up[0]]
    rl = math.sqrt(sum(x*x for x in r))
    r = [x/rl for x in r]
    u = [r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]]
    return r, u, f

def proj(p, pos, target, fov=35.0, aspect=1.6):
    r,u,f = cam_basis(pos,target)
    d = [p[i]-pos[i] for i in range(3)]
    z = sum(d[i]*f[i] for i in range(3))
    if z <= 0.01: return None
    x = sum(d[i]*r[i] for i in range(3))
    y = sum(d[i]*u[i] for i in range(3))
    th = math.tan(math.radians(fov)/2)
    sx = x/(z*th*aspect)
    sy = y/(z*th)
    return (0.5+sx/2, 0.5-sy/2)

def solvex(sx, z, y, pos, target, lo=-30, hi=30, fov=35.0, aspect=1.6):
    for _ in range(80):
        mid=(lo+hi)/2
        p=[mid,y,z]
        r=proj(p,pos,target,fov,aspect)
        if r is None: return None
        if r[0] < sx: lo=mid
        else: hi=mid
    return (lo+hi)/2

CAM = ([0.3,2.35,10.8],[0.3,1.6,0.0])
targets = [
    ("funnel",      [-0.55,0.35,-2.6]),
    ("funnelLbl",   [-0.55+0.98*0.8, 0.35+0.6*0.8, -2.6+0.05*0.8]),
    ("funnelLbl0",  [-0.55+0.98*0.8, 0.35+0.0*0.8, -2.6+0.05*0.8]),
    ("funnelLbl2",  [-0.55+0.98*0.8, 0.35-0.6*0.8, -2.6+0.05*0.8]),
    ("revenue",     [1.85,0.35,-2.6]),
    ("revLabel",    [1.85,0.35+0.98*0.8,-2.6]),
    ("eco",         [3.3,0.45,-2.6]),
    ("ecoLabel",    [3.3,0.45+1.0*0.8,-2.6]),
    ("daily",       [4.55,1.15,-2.6]),
    ("dailyLbl",    [4.55,1.15-0.78*0.72,-2.6]),
    ("mascot",      [4.13,1.05,-0.0]),
    ("grid c0r0",   [-0.06,3.5,-1.2]),
    ("grid c2r1",   [2.71,2.35,-1.2]),
]
for name,p in targets:
    print(name, [round(v,3) for v in p], proj(p, CAM[0], CAM[1]))
