'use strict';
const userNameInput = document.getElementById('user-name');
const assessmentButton = document.getElementById('assessment');
const resultDivision = document.getElementById('result-area');
const tweetDivision = document.getElementById('tweet-area');

assessmentButton.addEventListener(
  'click',
  () => {
    const userName = userNameInput.value;
    if (userName.length === 0) {
      // 名前が空の時は処理を終了する
      return;
    }
    
    // 連打防止のためボタンを無効化し、前の結果やクラスをクリアする
    assessmentButton.disabled = true;
    resultDivision.removeAttribute('class');
    resultDivision.innerText = '';
    tweetDivision.innerText = '';

    // ローディング画面を表示する
    resultDivision.innerHTML = `
      <div class="card border-primary mt-3">
        <div class="card-body text-center py-4">
          <div class="spinner-border text-primary mb-3" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <h5 class="card-title text-primary fw-bold" id="loading-message">
            ${escapeHtml(userName)}さんの魅力を解析中…
          </h5>
          <p class="card-text text-muted small mb-0">少々お待ちください</p>
        </div>
      </div>
    `;

    // 0.8秒後にメッセージを切り替える
    setTimeout(() => {
      const loadingMessage = document.getElementById('loading-message');
      if (loadingMessage) {
        loadingMessage.innerText = '隠れた才能をスキャンしています…';
      }
    }, 800);

    // 合計1.6秒後にローディングを消して、実際の診断結果を表示する
    setTimeout(() => {
      showResult(userName);
      assessmentButton.disabled = false; // ボタンを再び押せるようにする
    }, 1600);
  }
);

userNameInput.addEventListener(
  'keydown',
  (event) => {
    if (event.key === 'Enter') {
      assessmentButton.dispatchEvent(new Event('click'))
    }
  }
);

function getRarity(userName) {
  let sumOfCharCode = 0;
  for (let i = 0; i < userName.length; i++) {
    sumOfCharCode += userName.charCodeAt(i);
  }

  // 0〜9の10段階で判定（UR: 20%, SR: 30%, R: 50%）
  const rarityScore = sumOfCharCode % 10;

  if (rarityScore >= 8) {
    // 8, 9 のとき：ウルトラレア（赤枠・太枠・影付き）
    return {
      label: 'UR ★★★★★',
      cardClass: 'card border-danger border-3 shadow mt-3',
      headerClass: 'card-header text-bg-danger d-flex justify-content-between align-items-center fw-bold',
      badgeClass: 'badge bg-light text-danger'
    };
  } else if (rarityScore >= 5) {
    // 5, 6, 7 のとき：スーパーレア（金色枠・太枠）
    return {
      label: 'SR ★★★★',
      cardClass: 'card border-warning border-3 shadow-sm mt-3',
      headerClass: 'card-header text-bg-warning d-flex justify-content-between align-items-center fw-bold',
      badgeClass: 'badge bg-dark text-warning'
    };
  } else {
    // 0〜4 のとき：レア（青枠）
    return {
      label: 'R ★★★',
      cardClass: 'card border-primary border-2 mt-3',
      headerClass: 'card-header text-bg-primary d-flex justify-content-between align-items-center',
      badgeClass: 'badge bg-light text-primary'
    };
  }
}

function showResult(userName) {
  // 診断結果表示エリアの作成
  resultDivision.innerText = '';

  // レア度情報を取得
  const rarity = getRarity(userName);

  // headerDivision の作成
  const headerDivision = document.createElement('div');
  headerDivision.setAttribute('class', rarity.headerClass);

  const titleSpan = document.createElement('span');
  titleSpan.innerText = '診断結果';

  const badgeSpan = document.createElement('span');
  badgeSpan.setAttribute('class', rarity.badgeClass);
  badgeSpan.innerText = rarity.label;

  headerDivision.appendChild(titleSpan);
  headerDivision.appendChild(badgeSpan);

  // bodyDivision の作成
  const bodyDivision = document.createElement('div');
  bodyDivision.setAttribute('class', 'card-body');

  const paragraph = document.createElement('p');
  paragraph.setAttribute('class', 'card-text fs-5');
  const result = assessment(userName);
  paragraph.innerText = result;
  bodyDivision.appendChild(paragraph);

  // resultDivision にレア度に応じた枠線のスタイルを適用する
  resultDivision.setAttribute('class', rarity.cardClass);

  // headerDivision と bodyDivision を resultDivision に差し込む
  resultDivision.appendChild(headerDivision);
  resultDivision.appendChild(bodyDivision);
  
  // ツイートエリアの作成
  tweetDivision.innerText = '';
  const anchor = document.createElement('a');
  const hrefValue =
    'https://x.com/intent/tweet?button_hashtag=' +
    encodeURIComponent('あなたのいいところ') +
    '&ref_src=twsrc%5Etfw';

  anchor.setAttribute('href', hrefValue);
  anchor.setAttribute('class', 'twitter-hashtag-button');
  anchor.setAttribute('data-text', result);
  anchor.innerText = 'Tweet #あなたのいいところ';

  tweetDivision.appendChild(anchor);

  const script = document.createElement('script');
  script.setAttribute('src', 'https://platform.twitter.com/widgets.js');
  tweetDivision.appendChild(script);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, "'");
}

const answers = [
  '###userName###のいいところは声です。###userName###の特徴的な声は皆を惹きつけ、心に残ります。',
  '###userName###のいいところはまなざしです。###userName###に見つめられた人は、気になって仕方がないでしょう。',
  '###userName###のいいところは情熱です。###userName###の情熱に周りの人は感化されます。',
  '###userName###のいいところは厳しさです。###userName###の厳しさがものごとをいつも成功に導きます。',
  '###userName###のいいところは知識です。博識な###userName###を多くの人が頼りにしています。',
  '###userName###のいいところはユニークさです。###userName###だけのその特徴が皆を楽しくさせます。',
  '###userName###のいいところは用心深さです。###userName###の洞察に、多くの人が助けられます。',
  '###userName###のいいところは見た目です。内側から溢れ出る###userName###の良さに皆が気を惹かれます。',
  '###userName###のいいところは決断力です。###userName###がする決断にいつも助けられる人がいます。',
  '###userName###のいいところは思いやりです。###userName###に気をかけてもらった多くの人が感謝しています。',
  '###userName###のいいところは感受性です。###userName###が感じたことに皆が共感し、わかりあうことができます。',
  '###userName###のいいところは節度です。強引すぎない###userName###の考えに皆が感謝しています。',
  '###userName###のいいところは好奇心です。新しいことに向かっていく###userName###の心構えが多くの人に魅力的に映ります。',
  '###userName###のいいところは気配りです。###userName###の配慮が多くの人を救っています。',
  '###userName###のいいところはそのすべてです。ありのままの###userName###自身がいいところなのです。',
  '###userName###のいいところは自制心です。やばいと思ったときにしっかりと衝動を抑えられる###userName###が皆から評価されています。'
];

/**
 * 名前の文字列を渡すと診断結果を返す関数
 * @param {string} userName ユーザの名前
 * @return {string} 診断結果
 */
function assessment(userName) {
  // 全文字のコード番号を取得してそれを足し合わせる
  let sumOfCharCode = 0;
  for (let i = 0; i < userName.length; i++) {
    sumOfCharCode = sumOfCharCode + userName.charCodeAt(i);
  }

  // 文字のコード番号の合計を回答の数で割って添字の数値を求める
  const index = sumOfCharCode % answers.length;
  let result = answers[index];

  // TODO ###userName### をユーザの名前に置き換える
  result = result.replaceAll('###userName###', userName);
  return result;
}

// テストを行う関数
function test() {
  console.log('診断結果の文章のテスト');

  //太郎
  console.log('太郎');
  console.assert(
    assessment('太郎') ===
    '太郎のいいところは決断力です。太郎がする決断にいつも助けられる人がいます。',
    '診断結果の文言の特定の部分を名前に置き換える処理が正しくありません。'
  );

  //次郎
  console.log('次郎');
  console.assert(
    assessment('次郎') ===
    '次郎のいいところは自制心です。やばいと思ったときにしっかりと衝動を抑えられる次郎が皆から評価されています。',
    '診断結果の文言の特定の部分を名前に置き換える処理が正しくありません。'
  );

  //花子
  console.log('花子');
  console.assert(
    assessment('花子') ===
    '花子のいいところはまなざしです。花子に見つめられた人は、気になって仕方がないでしょう。',
    '診断結果の文言の特定の部分を名前に置き換える処理が正しくありません。'
  );
  
  console.log('診断結果の文章のテスト終了');
}

test();