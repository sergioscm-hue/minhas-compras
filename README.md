# minhas-compras
## Compartilhamento

O código de acesso ao Firebase está em `src/cloud.js`. O `cloud.js` publicado é gerado com:

    npm i firebase esbuild
    npx esbuild src/cloud.js --bundle --minify --format=iife --outfile=cloud.js

O acesso aos dados é restrito pelas regras do Firestore, configuradas no console do Firebase.
