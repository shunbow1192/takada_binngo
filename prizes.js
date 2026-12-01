// 景品一覧（写真と商品名）
(() => {
  'use strict';

  const PRIZES = [
    {
      name: '松阪牛',
      image: '松阪牛ギフト 豪華絢爛ポスター.png'
    },
    {
      name: 'JTB旅行チケット 25,000円分',
      image: 'JTB旅行券25,000円分の旅広告.png'
    },
    {
      name: 'AirPods 5',
      image: 'ミニマルなAirPods5製品ポスター.png'
    },
    {
      name: '？？？',
      image: ''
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
      img.onerror = showPlaceholder;
      photoBox.appendChild(img);
    } else {
      showPlaceholder();
    }

    const content = document.createElement('div');
    content.className = 'prize-content';

    const title = document.createElement('h3');
    title.textContent = prize.name;

    content.appendChild(title);
    card.append(photoBox, content);
    grid.appendChild(card);
  });
})();
