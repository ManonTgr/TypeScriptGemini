//Exercice 1

// 1. Type pour la clé API (string)
type APIKEY = string;

// 2. Type pour le nom du modèle avec inférence
const gemini = "gemini-2.5-flash-lite";

// 3. Types spéciaux
type timestamp = number;
type debug = boolean;
type metadonne = any;
type brutes = unknown;

// 4. Export des types (Enums et Interfaces)

// TODO: Créez un enum pour les rôles de messages
enum rolemessage {
    USER,
    MODEL,
    SYSTEM,
}

// TODO: Créez un enum pour les niveaux de température
enum niveauxtemperature {
    LOW = 0.2,
    MEDIUM = 0.7,
    HIGHT = 1.0
}

// TODO: Définissez un type pour un message
type Message = {
    role: rolemessage;
    content: string;
    timestamp: number;
}

// TODO: Définissez un type pour l'historique des messages
type historiqueMessage = Message[];

// TODO: Définissez un type pour la configuration de génération
type Generation = {
    temperature: number;
    maxOutputTokens: number;
    topk?: number;
    topP?: number;
}

// TODO: Définissez un type pour les métadonnées de réponse
type Metadonne = {
    model: string;
    tokensUsed: number;
    finishReason?: string;
}

// TODO: Créez une interface pour les options de requête
interface Optionrequete {
    prompt: string;
    config?: Generation;
    history?: historiqueMessage;
}

// TODO: Créez une interface pour une réponse réussie
interface ReponseValide {
    succes: true;
    data: string;
    metadata: Metadonne;
}

// TODO: Créez une interface pour une réponse échouée
interface ReponseEchoue {
    succes: false;
    error: string;
    code: number;
}

// TODO: Créez un type union pour ApiResponse
type ApiResponse = ReponseValide | ReponseEchoue;

// TODO: Créez une interface pour les statistiques
interface Statistiques {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
}

// TODO: Créez une fonction de casting pour vérifier si une réponse est un succès
function isSuccessResponse(response: ApiResponse): response is ReponseValide {
    return response.succes === true;
}


// --- EXERCICE 5 : UTILITAIRES ---

// TODO: Créez une fonction qui valide une clé API
function validateApiKey(apiKey: string): boolean {
    return apiKey.startsWith("AI") && apiKey.length >= 20;
}

// TODO: Créez une fonction qui formate un prompt
function formatPrompt(prompt: string, maxLength: number = 1000): string {
    if (prompt.length > maxLength) {
        return prompt.slice(0, maxLength) + "...";
    }
    return prompt;
}

// TODO: Créez une fonction avec paramètres par défaut
function createDefaultConfig(temperature: number = 0.7, maxTokens: number = 2048): Generation {
    return {
        temperature: temperature,
        maxOutputTokens: maxTokens
    };
}

// TODO: Créez une fonction fléchée qui calcule le temps écoulé
const calculateElapsedTime = (startTime: number): number => {
    return Date.now() - startTime;
};


// --- EXERCICE 6 : CLASSE CLIENT ---

// TODO: Créez une classe GeminiClient
class GeminiClient {
    // Propriétés privées
    private apiKey: string;
    private modelName: string;
    private readonly baseUrl: string = "https://generativelanguage.googleapis.com/v1beta";
    private stats: Statistiques;

    // Propriété publique
    public debug: boolean;

    // Constructeur
    constructor(apiKey: string, modelName: string = "gemini-2.5-flash-lite", debug: boolean = false) {
        this.apiKey = apiKey;
        this.modelName = modelName;
        this.debug = debug;
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0
        };
    }

    // 1. Méthode privée buildUrl
    private buildUrl(endpoint: string): string {
        return `${this.baseUrl}/models/${this.modelName}:${endpoint}?key=${this.apiKey}`;
    }

    // 2. Méthode publique async ask
    public async ask(options: Optionrequete): Promise<ApiResponse> {
        const startTime = Date.now();
        this.stats.totalRequests++;

        try {
            const url = this.buildUrl("generateContent");
            
            const body = {
                contents: [{ parts: [{ text: options.prompt }] }],
                generationConfig: options.config || {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                },
            };

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (!response.ok) throw new Error(`Erreur API: ${response.status}`);

            // On utilise any pour pouvoir lire la réponse brute (type brutes/unknown)
            const rawData: any = await response.json();
            this.stats.successfulRequests++;

            // Retourne une ReponseValide
            return {
                succes: true,
                data: rawData.candidates[0].content.parts[0].text,
                metadata: {
                    model: this.modelName,
                    tokensUsed: rawData.usageMetadata?.totalTokenCount || 0,
                    finishReason: rawData.candidates[0].finishReason
                }
            };

        } catch (error) {
            this.stats.failedRequests++;
            // Retourne une ReponseEchoue
            return {
                succes: false,
                error: error instanceof Error ? error.message : "Erreur inconnue",
                code: 500
            };
        } finally {
            const duration = calculateElapsedTime(startTime);
            this.stats.averageResponseTime = 
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + duration) / this.stats.totalRequests;
        }
    }

    // 3. Méthode publique getStats
    public getStats(): Statistiques {
        return { ...this.stats };
    }

    // 4. Méthode publique resetStats
    public resetStats(): void {
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0
        };
    }

    // 5. Getter modelInfo
    get modelInfo(): string {
        return `Model: ${this.modelName}`;
    }
}

//Exercice 7

// TODO: Créez un type Partial pour une configuration optionnelle
// Nom : PartialConfig
// Basé sur GenerationConfig mais toutes les propriétés optionnelles
type PartialConfig = Partial<Generation>;

// TODO: Créez un type Required pour forcer toutes les propriétés
// Nom : RequiredConfig
// Basé sur GenerationConfig mais toutes les propriétés obligatoires
type RequiredConfig = Required<Generation>;

// TODO: Créez un type Readonly pour une configuration immutable
// Nom : ImmutableConfig
// Basé sur GenerationConfig

type ImmutableConfig = Readonly<Generation>;

// TODO: Créez un type Pick pour ne garder que certaines propriétés
// Nom : MinimalMessage
// Basé sur Message mais seulement role et content

type MinimalMessage = Pick<Message, "role" | "content">;

// TODO: Créez un type Omit pour exclure certaines propriétés
// Nom : MessageWithoutTimestamp
// Basé sur Message mais sans timestamp

type MessageWithoutTimestamp = Omit<Message, "timestamp">;

// TODO: Créez un type Record pour un dictionnaire de modèles
// Nom : ModelRegistry
// Clés : string, Valeurs : { name: string, description: string }

type ModelRegistry = Record<string, { name: string; description: string }>;


//Exercice 8

// TODO: Créez un type guard pour vérifier si une valeur est un Message
// Nom : isMessage
// Paramètre : value: unknown
// Retour : value is Message
// Vérifie la présence de role, content et timestamp
function isMessage(value: any): value is Message {
    return (
        value !== null &&
        typeof value === "object" &&
        "role" in value &&
        "content" in value &&
        "timestamp" in value
    );
}

// TODO: Créez un type guard pour vérifier si c'est une ErrorResponse
// Nom : isErrorResponse
// Paramètre : response: ApiResponse
// Retour : response is ErrorResponse (ReponseEchoue)
// Vérifie success === false
function isErrorResponse(response: ApiResponse): response is ReponseEchoue {
    // Note : on utilise 'succes' avec ta syntaxe
    return response.succes === false;
}

// TODO: Créez un type guard pour vérifier un tableau de messages
// Nom : isMessageArray
// Paramètre : value: unknown
// Retour : value is Message[]
// Vérifie que c'est un tableau et que chaque élément est un Message
function isMessageArray(value: unknown): value is Message[] {
    return Array.isArray(value) && value.every(isMessage);
}

// TODO: Créez un type guard pour différencier les types de MessageRole
// Nom : isUserMessage
// Paramètre : message: Message
// Retour : boolean
// Vérifie si role === MessageRole.USER
function isUserMessage(message: Message): boolean {
    return message.role === rolemessage.USER;
}

//Exercie 9

// TODO: Créez une fonction générique qui récupère une propriété d'un objet
// Nom : getProperty
// Type générique : T, K extends keyof T
// Paramètres : obj: T, key: K
// Retour : T[K]
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
    return obj[key];
}

// TODO: Créez une fonction qui vérifie si une clé existe dans Statistics
// Nom : isStatKey
// Paramètre : key: string
// Retour : key is keyof Statistics
function isStatKey(key: string): key is keyof Statistiques {
    const keys: (keyof Statistiques)[] = ["totalRequests", "successfulRequests", "failedRequests", "averageResponseTime"];
    return keys.includes(key as keyof Statistiques);
}

// TODO: Créez un type pour les clés d'un GenerationConfig
// Nom : ConfigKeys
// Utilise keyof
type ConfigKeys = keyof Generation;

// TODO: Créez une fonction qui met à jour une propriété des statistiques
// Nom : updateStat
// Type générique : K extends keyof Statistics
// Paramètres : stats: Statistics, key: K, value: Statistics[K]
// Retour : Statistics
// Retourne un nouvel objet avec la propriété mise à jour
function updateStat<K extends keyof Statistiques>(stats: Statistiques, key: K, value: Statistiques[K]): Statistiques {
    return {
        ...stats,
        [key]: value
    };
}

// TODO: Créez un type qui rend toutes les clés string de Message optionnelles
// Nom : PartialStringFields
// Utilise keyof et types conditionnels
type PartialStringFields = {
    [K in keyof Message]: Message[K] extends string ? Message[K] | undefined : Message[K]
};



