	
import "dotenv/config";

//Exercice 10: 

// TODO: Importez GeminiClient et les types nécessaires

// TODO: Créez une fonction principale async
async function main() {

  // 1. Initialisez le client avec votre clé API

  process.env.GEMINI_API_KEY 
  
  // 2. Créez une instance de GeminiClient avec le modèle "gemini-2.5-flash-lite"

  const client = new GeminiClient(process.env.GEMINI_API_KEY as string, "gemini-2.5-flash-lite", true);

  console.log("--- Test du Client Gemini ---");
  console.log(client.modelInfo);

  // 3. Testez plusieurs requêtes avec différentes configurations
  const prompts = [
    "Explique-moi le TypeScript en deux phrases.",
    "Donne-moi une blague courte sur les développeurs."
  ];

  for (const prompt of prompts) {
    console.log(`\nEnvoi du prompt : "${prompt}"`);
    
    // On utilise une config personnalisée (Exercice 5)
    
    const config = createDefaultConfig(0.8, 100);

    const response = await client.ask({
      prompt: prompt,
      config: config
    });

    // 5. Gérez les erreurs (Utilisation du Type Guard isSuccessResponse)

    if (isSuccessResponse(response)) {
      console.log("Réponse reçue :");
      console.log(response.data);
      console.log(`Tokens utilisés : ${response.metadata.tokensUsed}`);
    } else {
      console.error(`Erreur ${response.code} : ${response.error}`);
    }
  }

  // 4. Affichez les statistiques

  console.log("\n--- Statistiques Finales ---");
  const stats = client.getStats();
  console.table(stats);
}

// TODO: Appelez la fonction main

main().catch(err => {
  console.error("Erreur fatale dans le main :", err);
});