// 景品一覧（写真と商品名）
(() => {
  'use strict';

  const PRIZES = [
    {
      name: '松阪牛',
      image: 'poster-matusakausi.jpg',
    },
    {
      name: 'JTB旅行チケット 30,000円分',
      image: 'poster-JTB.jpg'
    },
    {
      name: 'AirPods 5',
      image: 'poster-AirPods5.jpg'
    },
    {
      name: 'ハーゲンダッツ ギフトセット',
      image: 'poster-haagendazs.jpg'
    },
    {
      name: 'フラワーアレンジメント',
      image: 'poster-hana.jpg',
      sponsor: '景品提供：橿原神宮会館'
    }
  ];

  const grid = document.getElementById('prizeGrid');
  if (!grid) return;

  grid.replaceChildren();

  PRIZES.forEach(prize => {
    const card = document.createElement('article');
    card.className = 'prize-card';

    const photoBox = document.createElement('div');
    photoBox.className = 'prize-photo-box';

    const showPlaceholder = () => {
      photoBox.replaceChildren();
      const placeholder = document.createElement('span');
      placeholder.className = 'prize-placeholder';
      placeholder.textContent = '？';
      photoBox.appendChild(placeholder);
    };

    if (prize.image) {
      const img = document.createElement('img');
      img.src = './' + prize.image;
      img.alt = prize.name;
      img.className = 'prize-photo';
      img.loading = 'lazy';
      img.onerror = () => {
        // 新しい写真がまだGitHub Pagesに公開されていない間は旧画像を使う。
        if (prize.fallbackImage && !img.dataset.fallback) {
          img.dataset.fallback = 'true';
          img.src = './' + prize.fallbackImage;
        } else {
          showPlaceholder();
        }
      };
      photoBox.appendChild(img);
    } else {
      showPlaceholder();
    }

    const content = document.createElement('div');
    content.className = 'prize-content';

    const title = document.createElement('h3');
    title.textContent = prize.name;

    content.appendChild(title);
    if (prize.sponsor) {
      const sponsor = document.createElement('p');
      sponsor.className = 'prize-sponsor';
      sponsor.textContent = prize.sponsor;
      content.appendChild(sponsor);
    }
    card.append(photoBox, content);
    grid.appendChild(card);
  });
})();
