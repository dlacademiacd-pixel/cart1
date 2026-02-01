# Guide de déploiement gratuit

## Option 1 : Render.com (Recommandé - Simple)

1. **Créez un compte gratuit** sur [render.com](https://render.com)

2. **Connectez-vous** et cliquez sur **"+ New"** → **"Web Service"**

3. **Sélectionnez le dépôt** :
   - Connectez votre GitHub (fork/push ce projet d'abord)
   - Ou connectez directement ce dossier via **"Public Git repository"**
   - Entrez : `https://github.com/VotreUsername/cart1` (si vous avez forké)

4. **Configurez le déploiement** :
   - **Environment** : Node
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Region** : Europe (ou votre région)

5. **Variables d'environnement** (optionnel) :
   ```
   PORT=3000
   ADMIN_USER=admin
   ADMIN_PASS=password
   WHATSAPP_TO_NUMBER=243812615526
   ```

6. **Déployez** → Cliquez sur **"Create Web Service"**

Il créera automatiquement une URL publique comme :
```
https://cart1-xxx.onrender.com
```

---

## Option 2 : Railway.app (Alternative)

1. Créez un compte gratuit sur [railway.app](https://railway.app)
2. Cliquez **"New Project"** → **"Deploy from GitHub"**
3. Sélectionnez ce dépôt
4. Railway détecte automatiquement `package.json`
5. Ajouter les variables d'environnement si besoin
6. Déploiement automatique !

---

## Option 3 : Fly.io (Alternative)

1. Installez `flyctl` : `curl https://fly.io/install.sh | sh`
2. `flyctl auth login`
3. `cd /home/davidloko/Bureau/cart1`
4. `flyctl launch`
5. `flyctl deploy`

---

## Après le déploiement

- Accédez à votre app via l'URL publique
- Testez le formulaire
- L'URL de la photo sera remplacée par celle publique (ex: `https://yourapp.com/uploads/...`)
- Les données restent sauvegardées dans SQLite

## Notes importantes

- SQLite persiste les données localement sur le serveur (pas de base cloud séparée)
- Les photos s'upload et s'enregistrent dans `/public/uploads`
- Render offre 750h/mois gratuites (suffisant pour une app 24/7)
