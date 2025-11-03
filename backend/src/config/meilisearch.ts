import { MeiliSearch } from 'meilisearch';
import config from './env.js';

const meiliClient = new MeiliSearch({
  host: config.meilisearch.host,
  apiKey: config.meilisearch.apiKey
});

export default meiliClient;
