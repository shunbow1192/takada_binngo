/*
 * 高田同窓会ビンゴ大会：景品ページ切替ボタン
 * bingo-live.html と prizes.html の両方で読み込む。
 * 待機専用の bingo.html では絶対に読み込まない（開始前のFirestore読取0を守るため）。
 *
 * 表示状態は既存の bingo/finaleControl にある prizeNavVisible で管理。
 * finaleControl.revealed（最後の特別抽選の公開状態）は変更しない。
 */
(() => {
  'use strict';

  const isPrizesPage = document.body.dataset.page === 'prizes';
  const isAdminPage = !isPrizesPage && new URLSearchParams(location.search).get('admin') === '1';

  // この値は既存の公開用 bingo.js に入っている Firebase Web 設定と同じもの。
  // bingo-live.html では既存コードの設定（window.TAKADA_FINALE_SETTINGS）を優先する。
  // Firebaseプロジェクトを変更した場合だけ、ここの4項目も変更する。
  const PUBLIC_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAIb9hrN0w3RyXDQjNLrlLzckRiqlQfgIA',
    authDomain: 'takada-bingo.firebaseapp.com',
    projectId: 'takada-bingo',
    appId: '1:837777597491:web:869cef6cf186f869daef46'
  };
  const mainSettings = window.TAKADA_FINALE_SETTINGS || null;
  const firebaseConfig = mainSettings?.firebase || PUBLIC_FIREBASE_CONFIG;
  const administratorUid = mainSettings?.adminUid || '';

  let visible = false;
  let loadedFromServer = false;
  let currentUser = null;
  let busy = false;
  let fs = null;
  let controlRef = null;

  // 固定丸ボタンは最初から非表示。公開状態が真だと確認できてから表示する。
  const fab = document.createElement('a');
  fab.id = 'tkPrizeFab';
  fab.className = `tk-prize-fab${isPrizesPage ? ' is-return' : ''}`;
  fab.hidden = true;
  fab.href = isPrizesPage
    ? `./bingo.html${new URLSearchParams(location.search).get('admin') === '1' ? '?admin=1' : ''}`
    : './prizes.html';
  fab.setAttribute('aria-label', isPrizesPage ? '番号確認ページに戻る' : '景品一覧ページを見る');
  const fabEmoji = document.createElement('span');
  fabEmoji.className = 'tk-prize-fab-emoji';
  fabEmoji.setAttribute('aria-hidden', 'true');
  fabEmoji.textContent = isPrizesPage ? '🎱' : '🎁';
  const fabLabel = document.createElement('span');
  fabLabel.className = 'tk-prize-fab-label';
  fabLabel.textContent = isPrizesPage ? '番号確認' : '景品一覧';
  fab.append(fabEmoji, fabLabel);
  document.body.appendChild(fab);

  let panel = null;
  let status = null;
  let toggle = null;
  let message = null;

  if (isAdminPage) {
    const adminArea = document.getElementById('adminArea');
    if (adminArea) {
      panel = document.createElement('section');
      panel.className = 'tk-prize-control';
      panel.hidden = true; // 権限のあるGoogleアカウントでログインした後だけ表示
      panel.innerHTML = `
        <h2>🎁 景品ページの丸ボタン設定</h2>
        <p>一般参加者の「番号確認 ⇄ 景品一覧」ボタンを表示・非表示にします。通常のビンゴや最後の特別抽選には影響しません。</p>
        <div><span id="tkPrizeControlStatus" class="tk-prize-control-status">接続確認中…</span></div>
        <div class="tk-prize-control-actions">
          <button id="tkPrizeControlToggle" type="button" disabled>読み込み中…</button>
          <a href="./prizes.html" target="_blank" rel="noopener noreferrer">景品ページを確認</a>
        </div>
        <p id="tkPrizeControlMessage" class="tk-prize-control-message" role="status" aria-live="polite"></p>
      `;
      // 景品ボタンの設定を「抽選番号を登録」の直前に表示する。
      const numberRegistrationPanel = adminArea.querySelector('section[aria-labelledby="numberInputTitle"]');
      if (numberRegistrationPanel) {
        adminArea.insertBefore(panel, numberRegistrationPanel);
      } else {
        adminArea.appendChild(panel);
      }
      status = panel.querySelector('#tkPrizeControlStatus');
      toggle = panel.querySelector('#tkPrizeControlToggle');
      message = panel.querySelector('#tkPrizeControlMessage');
    }
  }

  function owner() {
    return isAdminPage && !!currentUser && !!administratorUid && currentUser.uid === administratorUid;
  }
  function render() {
    // キャッシュだけの情報や接続エラーでは、参加者向け表示は安全側（非表示）に倒す。
    fab.hidden = !(visible && loadedFromServer);
    if (!panel) return;
    panel.hidden = !owner();
    if (!owner()) return;
    status.textContent = !loadedFromServer ? '接続確認中…' : visible ? '現在：表示中' : '現在：非表示';
    status.classList.toggle('is-on', loadedFromServer && visible);
    toggle.textContent = busy ? '変更中…' : visible ? 'ボタンを非表示にする' : 'ボタンを表示する';
    toggle.classList.toggle('is-stop', visible);
    toggle.disabled = !loadedFromServer || busy;
  }

  async function start() {
    try {
      const sdk = 'https://www.gstatic.com/firebasejs/13.4.0/';
      const [appApi, dbApi, authApi] = await Promise.all([
        import(sdk + 'firebase-app.js'),
        import(sdk + 'firebase-firestore.js'),
        isAdminPage ? import(sdk + 'firebase-auth.js') : Promise.resolve(null)
      ]);
      const app = appApi.getApps().length ? appApi.getApp() : appApi.initializeApp(firebaseConfig);
      fs = dbApi;
      const db = fs.getFirestore(app);
      controlRef = fs.doc(db, 'bingo', 'finaleControl');

      // 公開状態は特別抽選と同じ「既存の制御文書」の別フィールドを利用。
      // ボールが出るたびに追加の読取が起こる新規文書は作らない。
      fs.onSnapshot(controlRef, { includeMetadataChanges: true }, snap => {
        visible = snap.exists() && snap.data().prizeNavVisible === true;
        loadedFromServer = !snap.metadata.fromCache;
        if (message && loadedFromServer) message.textContent = '';
        render();
      }, err => {
        visible = false;
        loadedFromServer = false;
        if (message) message.textContent = '公開状態の取得に失敗しました：' + err.message;
        render();
      });

      if (isAdminPage && panel && authApi) {
        const auth = authApi.getAuth(app);
        authApi.onAuthStateChanged(auth, user => {
          currentUser = user;
          render();
        });
        toggle.addEventListener('click', async () => {
          if (!owner() || !loadedFromServer || busy) return;
          const next = !visible;
          const question = next
            ? '参加者に「景品一覧」の丸ボタンを表示しますか？'
            : '参加者の切替ボタンを非表示にしますか？';
          if (!window.confirm(question)) return;
          busy = true;
          message.textContent = '';
          render();
          try {
            // merge:true で特別抽選の revealed 等を保持する。
            await fs.setDoc(controlRef, { prizeNavVisible: next }, { merge: true });
            message.textContent = next ? '景品ボタンを表示しました。' : '景品ボタンを非表示にしました。';
          } catch (err) {
            message.textContent = '変更できませんでした：' + err.message;
          } finally {
            busy = false;
            render();
          }
        });
      }
    } catch (err) {
      if (message) message.textContent = 'Firebase接続エラー：' + err.message;
      visible = false;
      loadedFromServer = false;
      render();
    }
  }

  render();
  start();
})();
