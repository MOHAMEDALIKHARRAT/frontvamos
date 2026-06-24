# Welcome to your Lovable project

## Project info


**URL**: https://lovable.dev/projects/7be249a1-65ef-4aa8-bd94-14bc53efdf10

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/7be249a1-65ef-4aa8-bd94-14bc53efdf10) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/7be249a1-65ef-4aa8-bd94-14bc53efdf10) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes it is!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)



lorsque je change le pack_categorie je veut que le prix_ttc change comme le nouveau pack_categorie "tarif" avec je te donne un exemple si le abnms a 	
date_debut = 2025-01-01 ,
date_fin = 2026-04-01,
et on change le packcategorie a la date de  2026-02-01 et le prix_ttc = 300 et le avance_paiement = 50
dans ce ca tu doit changer le prix_ttc par une nouvelle valeur = le prix de 1 mois de lencien packcategorie - avance_paiement + le nouvau prix_ttc de nouveau packcategorie 

remarque pour calculer le prix dun moins il sufie de faire 300/3 , et si il aconsommer just 5 jour par exemple tu doit calculer combien cest 5 jour en du prix
