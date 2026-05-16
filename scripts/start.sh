#!/bin/bash

# Chargement de NVM (adapter le chemin si nécessaire)
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Se placer dans le dossier du projet
cd /home/vigies/vigies

# Installation, Build et Start
npm install
npm run build
npm run start