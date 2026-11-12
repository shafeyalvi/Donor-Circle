# Donor Circle: Free Deploy (ek hi link par poori website)

Frontend + Backend dono **ek hi Render service** se chalte hain, to link ek hi hoga:
`https://donor-circle.onrender.com`

Teen free accounts chahiye: **MongoDB Atlas** (database), **Cloudinary** (NGO documents), **Render** (website). Code **GitHub** se jayega.

---
## Kaunsi cheez kahan jati hai?
| Cheez | Kahan |
|---|---|
| Poora code (yeh folder) | **GitHub** repo |
| Database (users, needs...) | **MongoDB Atlas** |
| NGO ke PDF / images | **Cloudinary** |
| Website (frontend + backend) | **Render** (GitHub se auto-pull) |

---
## Step 1: MongoDB Atlas
1. mongodb.com/atlas → account → **Create Free Cluster (M0)**
2. Database Access → user banao (username + password note karo)
3. Network Access → **Add IP → Allow from anywhere (0.0.0.0/0)**
4. Connect → Drivers → string copy karo, `<password>` badlo aur `.net/` ke baad `donorcircle` likho:
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/donorcircle?retryWrites=true&w=majority`
   → yeh hai tumhara **MONGO_URI**

## Step 2: Cloudinary
1. cloudinary.com → free account
2. Dashboard / Settings → **API Keys** → **API environment variable** copy karo, aisa dikhega:
   `cloudinary://123456789:abcDEF...@mycloudname`
   → yeh hai tumhara **CLOUDINARY_URL**

## Step 3: GitHub
1. github.com pe naya repo banao (Private theek hai)
2. Yeh poora folder upload/push karo (`.env` aur `node_modules` automatically ignore hote hain)

## Step 4: Render
1. render.com → GitHub se login → **New → Blueprint** → apni repo chuno
   (`render.yaml` file sab settings khud bhar degi)
2. Poochhe to teen values daalo:
   - `MONGO_URI` = Step 1 wali
   - `CLOUDINARY_URL` = Step 2 wali
   - `JWT_SECRET` = koi bhi lamba random text (e.g. `kjh38sd9f8sdf73hfs8d7f`)
3. **Apply / Deploy** dabao, 5-8 min lagte hain.
4. Done: Render jo link de (`https://donor-circle-xxxx.onrender.com`) wahi poori website hai.

(Agar Blueprint na chale to **New → Web Service**: Build Command =
`npm install --include=dev --prefix frontend && npm run build --prefix frontend && npm install --prefix backend`
, Start Command = `node backend/server.js`, aur 3 env variables upar wale.)

---
## Pehla Admin account
Naya database khali hota hai. Website pe normal user register karo, phir Atlas → Browse Collections → `users` → apne user ka `role` badal ke `"admin"` kar do.

## Dhyan rakho
- Render free: 15 min idle ke baad sleep, pehli request 30-50 sec leti hai.
- Local chalane ke liye: `backend/.env` banao (`.env.example` dekho), `CLOUDINARY_URL` khali chor sakte ho (files local `uploads/` mein jayengi). Frontend: `npm run dev`.
