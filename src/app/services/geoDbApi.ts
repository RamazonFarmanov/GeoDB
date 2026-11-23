import { environment } from "../../environments/environment";

/** Базовый адрес GeoDB Cities API (RapidAPI) */
export const GEO_DB_API_URL = "https://wft-geo-db.p.rapidapi.com/v1/geo";

/** Заголовки авторизации RapidAPI; ключ берётся из environment.ts, а не хранится в коде */
export const GEO_DB_HEADERS = {
    "x-rapidapi-host": "wft-geo-db.p.rapidapi.com",
    "x-rapidapi-key": environment.rapidApiKey
};