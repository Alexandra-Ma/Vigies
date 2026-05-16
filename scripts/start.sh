#!/bin/bash

# Chargement de NVM (adapter le chemin si nécessaire)
export NVM_DIR="$HOME/vigies/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Se placer dans le dossier du projet
cd /home/vigies/vigies

# 3. Dire à NVM de lire le fichier .nvmrc
# Si la version n'est pas installée localement, 'nvm install' l'installera automatiquement
nvm install

# Installation, Build et Start
npm install
npm run build
npm run start