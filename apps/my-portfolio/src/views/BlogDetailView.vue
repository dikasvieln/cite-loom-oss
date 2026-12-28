<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { articles } from '../services/articles';

const route = useRoute();
const article = computed(() =>
  articles.find((item) => item.slug === route.params.slug)
);
const comments = ref<{ name: string; body: string }[]>([]);
const commenterName = ref('');
const commentBody = ref('');
const commentError = ref('');

function addComment(): void {
  const name = commenterName.value.trim();
  const body = commentBody.value.trim();
  if (!name || !body) {
    commentError.value = 'Add your name and a comment before posting.';
    return;
  }

  comments.value.push({ name, body });
  commenterName.value = '';
  commentBody.value = '';
  commentError.value = '';
}
</script>

<template>
  <main v-if="article" class="blog-detail">
    <RouterLink class="blog-detail__back" to="/blog">
      <span aria-hidden="true">←</span> All stories
    </RouterLink>

    <header class="blog-detail__header">
      <p class="blog-detail__eyebrow">{{ article.category }} · WRITING &amp; NOTES</p>
      <h1>{{ article.title }}</h1>
      <p class="blog-detail__intro">{{ article.excerpt }}</p>
      <p class="blog-detail__meta">
        <span>Aulia Mahardika</span><span aria-hidden="true">·</span>
        <time>{{ article.publishedAt }}</time><span aria-hidden="true">·</span>
        <span>{{ article.readTime }}</span>
      </p>
    </header>

    <article class="blog-detail__content">
      <p v-for="paragraph in article.paragraphs" :key="paragraph">
        {{ paragraph }}
      </p>
    </article>

    <section class="blog-detail__comments" aria-labelledby="comments-heading">
      <div class="blog-detail__comments-heading">
        <div>
          <p class="blog-detail__eyebrow">JOIN THE CONVERSATION</p>
          <h2 id="comments-heading">Comments</h2>
        </div>
        <span>{{ comments.length }}</span>
      </div>

      <form class="blog-detail__comment-form" @submit.prevent="addComment">
        <label for="commenter-name">Name</label>
        <input
          id="commenter-name"
          v-model="commenterName"
          autocomplete="name"
          maxlength="80"
          required
        />
        <label for="comment-body">Your comment</label>
        <textarea
          id="comment-body"
          v-model="commentBody"
          rows="4"
          maxlength="2000"
          required
        ></textarea>
        <p v-if="commentError" class="blog-detail__error" role="alert">
          {{ commentError }}
        </p>
        <button type="submit">Post comment</button>
      </form>

      <p v-if="comments.length === 0" class="blog-detail__empty">
        No comments yet. Be the first to share a thought.
      </p>
      <ol v-else class="blog-detail__comment-list">
        <li v-for="(comment, index) in comments" :key="`${index}-${comment.name}`">
          <h3>{{ comment.name }}</h3>
          <p>{{ comment.body }}</p>
        </li>
      </ol>
    </section>
  </main>
  <main v-else class="blog-detail blog-detail--missing">
    <p class="blog-detail__eyebrow">STORY NOT FOUND</p>
    <h1>This article isn’t available.</h1>
    <RouterLink class="blog-detail__back" to="/blog">Return to all stories</RouterLink>
  </main>
</template>

<style lang="scss" scoped>
.blog-detail {
  max-width: 860px;
  margin: 0 auto;
  padding: 52px 32px 88px;
  color: #242424;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.blog-detail__back {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  color: #9e3b08;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.blog-detail__back:hover {
  color: #6f2906;
}

.blog-detail__header {
  padding: 38px 0 30px;
  border-bottom: 1px solid #e6e6e6;
}

.blog-detail__eyebrow {
  margin: 0 0 14px;
  color: #c94d0a;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.13em;
}

.blog-detail__header h1,
.blog-detail--missing h1 {
  max-width: 760px;
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(38px, 7vw, 68px);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.08;
}

.blog-detail__intro {
  max-width: 680px;
  margin: 18px 0 18px;
  color: #6b6b6b;
  font-size: 18px;
  line-height: 1.65;
}

.blog-detail__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin: 0;
  color: #777;
  font-size: 13px;
}

.blog-detail__content {
  max-width: 680px;
  padding: 30px 0 44px;
}

.blog-detail__content p,
.blog-detail__comment-list p {
  margin: 0 0 22px;
  color: #414141;
  font-size: 17px;
  line-height: 1.9;
}

.blog-detail__comments {
  max-width: 680px;
  padding-top: 30px;
  border-top: 1px solid #e6e6e6;
}

.blog-detail__comments-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.blog-detail__comments-heading h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 30px;
  font-weight: 500;
}

.blog-detail__comments-heading > span {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 50%;
  background: #f2f2f2;
  color: #555;
  font-size: 13px;
}

.blog-detail__comment-form {
  display: grid;
  gap: 9px;
}

.blog-detail__comment-form label {
  margin-top: 8px;
  color: #454545;
  font-size: 13px;
  font-weight: 600;
}

.blog-detail__comment-form input,
.blog-detail__comment-form textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid #dedede;
  border-radius: 8px;
  background: #fff;
  color: #242424;
  font: inherit;
}

.blog-detail__comment-form textarea {
  resize: vertical;
}

.blog-detail__comment-form input:focus,
.blog-detail__comment-form textarea:focus {
  outline: 2px solid #e8590c;
  outline-offset: 2px;
}

.blog-detail__comment-form button {
  justify-self: start;
  margin-top: 6px;
  padding: 11px 18px;
  border: 0;
  border-radius: 999px;
  background: #c94d0a;
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.blog-detail__comment-form button:hover {
  background: #9e3b08;
}

.blog-detail__error {
  margin: 0;
  color: #a32116;
  font-size: 13px;
}

.blog-detail__empty {
  margin: 28px 0 0;
  color: #777;
  font-size: 14px;
}

.blog-detail__comment-list {
  display: grid;
  gap: 18px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.blog-detail__comment-list li {
  padding: 18px 0 0;
  border-top: 1px solid #e6e6e6;
}

.blog-detail__comment-list h3 {
  margin: 0 0 8px;
  font-size: 14px;
}

.blog-detail__comment-list p {
  margin-bottom: 0;
  font-size: 15px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.blog-detail--missing {
  min-height: 60vh;
}

@media (max-width: 600px) {
  .blog-detail {
    padding: 36px 20px 60px;
  }

  .blog-detail__header {
    padding-top: 30px;
  }

  .blog-detail__intro {
    font-size: 16px;
  }

  .blog-detail__content p {
    font-size: 16px;
  }
}
</style>