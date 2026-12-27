import type { Article } from '../articles/article.model';

export interface Comment {
    id: number;
    body: string;
    createdAt: string;
    updatedAt: string;
    article?: Article;
}