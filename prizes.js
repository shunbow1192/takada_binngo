/*
 * 高田同窓会ビンゴ大会：景品の内容はここで編集できます。
 * ４番目が決まったら、name / subtitle / icon / label を書き換えてください。
 * Firestoreや管理画面の変更は不要です。
 */
(() => {
  'use strict';

  const PRIZES = [
    {
      name: '松阪牛',
      subtitle: 'ごちそう気分を楽しめる、うれしいグルメ景品！',
      icon: '🥩',
      label: 'GOURMET',
      color: 'peach'
    },
    {
      name: 'JTB旅行チケット',
      subtitle: '25,000円分の旅行チケットで、次の思い出を！',
      icon: '🧳',
      label: 'TRAVEL · 25,000円分',
      color: 'sky'
    },
    {
      name: 'AirPods 5',
      subtitle: '毎日がもっと楽しくなる、人気のオーディオ景品！',
      icon: '🎧',
      label: 'GADGET',
      color: 'lilac'
    },
    // ↓ 景品が決定したら、この４行を書き換えてください。
    {
      name: '？？？',
      subtitle: '最後の１つは、決まり次第公開！ お楽しみに。',
      icon: '🎁',
      label: 'COMING SOON',
      color: 'lemon'
    }
  ];

  const grid = document.getElementById('prizeGrid');
  if (!grid) return;
  grid.replaceChildren();

  PRIZES.forEach((prize, i) => {
    const article = document.createElement('article');
    article.className = `prize-card theme-${prize.color}`;

    const media = document.createElement('div');
    media.className = 'prize-art';
    media.setAttribute('aria-hidden', 'true');
    const sparkle1 = document.createElement('span');
    sparkle1.className = 'art-sparkle art-sparkle-a';
    sparkle1.textContent = '✦';
    const sparkle2 = document.createElement('span');
    sparkle2.className = 'art-sparkle art-sparkle-b';
    sparkle2.textContent = '✳';
    const emoji = document.createElement('span');
    if (prize.color === 'lilac') {
      // 無線イヤホンのシンプルなイラスト（商品写真は使いません）
      emoji.className = 'art-earbuds';
      const left = document.createElement('span');
      left.className = 'art-earbud left';
      const right = document.createElement('span');
      right.className = 'art-earbud right';
      emoji.append(left, right);
    } else {
      emoji.className = 'art-emoji';
      emoji.textContent = prize.icon;
    }
    media.append(sparkle1, sparkle2, emoji);

    const body = document.createElement('div');
    body.className = 'prize-content';
    const row = document.createElement('div');
    row.className = 'prize-meta';
    const number = document.createElement('span');
    number.className = 'prize-number';
    number.textContent = `PRIZE ${String(i + 1).padStart(2, '0')}`;
    const tag = document.createElement('span');
    tag.className = 'prize-label';
    tag.textContent = prize.label;
    row.append(number, tag);
    const heading = document.createElement('h3');
    heading.textContent = prize.name;
    const subtitle = document.createElement('p');
    subtitle.textContent = prize.subtitle;
    body.append(row, heading, subtitle);
    article.append(media, body);
    grid.appendChild(article);
  });
})();
