// 앱 프로젝트(android/)를 만든 직후, 우리 게임에 맞게 필요한 설정만 덧붙이는 스크립트예요.
// 하는 일:
//   1) 화면을 세로로 고정 (게임이 세로 화면용이라서)
//   2) 앱 아이콘 + 시작 화면(스플래시) 그림을 우리 게임 것으로 교체 (resources/android-res 폴더의 내용을 그대로 덮어써요)
//   3) 안드로이드 12 이상 시작 화면의 배경색·아이콘 지정
//   4) AdMob 광고용 '앱 ID'를 앱 설정(AndroidManifest)에 넣기
//   5) 도전장 링크(https://kimdonghun22.github.io/Monster-Cutting_game/…)를 누르면 브라우저 대신 이 앱이 바로 열리게 하기 (안드로이드 앱 링크)
import { readFileSync, writeFileSync, cpSync, existsSync } from 'node:fs';

// ★ AdMob 앱 ID. 출시용 진짜 앱 ID예요 (AdMob 사이트 '사각사각 몬스터' 앱 설정의 앱 ID).
//   연습용으로 되돌릴 때는 구글 연습용 앱 ID 'ca-app-pub-3940256099942544~3347511713' 로 바꾸세요.
const ADMOB_APP_ID = 'ca-app-pub-9620735918750889~5992384544';

// 1) 세로 고정
const manifestFile = 'android/app/src/main/AndroidManifest.xml';
let xml = readFileSync(manifestFile, 'utf8');
if (!xml.includes('android:screenOrientation')) {
  xml = xml.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="portrait"');
  writeFileSync(manifestFile, xml);
  console.log('세로 고정 설정을 추가했어요');
} else {
  console.log('이미 세로 고정 설정이 있어요');
}

// 2) 아이콘·스플래시 그림 덮어쓰기
const resSrc = 'resources/android-res';
if (existsSync(resSrc)) {
  cpSync(resSrc, 'android/app/src/main/res', { recursive: true, force: true });
  console.log('앱 아이콘과 시작 화면 그림을 교체했어요');
} else {
  console.log('resources/android-res 폴더가 없어서 아이콘 교체는 건너뛰었어요');
}

// 3) 안드로이드 12+ 시작 화면 (배경색 + 얼굴 아이콘)
const stylesFile = 'android/app/src/main/res/values/styles.xml';
let styles = readFileSync(stylesFile, 'utf8');
if (!styles.includes('windowSplashScreenBackground')) {
  const re = /(<style name="AppTheme\.NoActionBarLaunch"[^>]*>)([\s\S]*?)(<\/style>)/;
  if (re.test(styles)) {
    styles = styles.replace(re, (m, open, body, close) =>
      `${open}${body}    <item name="windowSplashScreenBackground">#120821</item>\n        <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon</item>\n    ${close}`);
    writeFileSync(stylesFile, styles);
    console.log('시작 화면 배경색과 아이콘을 지정했어요');
  } else {
    console.log('주의: NoActionBarLaunch 스타일을 찾지 못해서 시작 화면 설정을 건너뛰었어요');
  }
} else {
  console.log('이미 시작 화면 설정이 있어요');
}

// 4) AdMob 앱 ID
{
  const mf = 'android/app/src/main/AndroidManifest.xml';
  let m = readFileSync(mf, 'utf8');
  if (!m.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    if (m.includes('</application>')) {
      m = m.replace('</application>',
        `    <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="${ADMOB_APP_ID}" />\n    </application>`);
      writeFileSync(mf, m);
      console.log('AdMob 앱 ID를 설정에 넣었어요');
    } else {
      console.log('주의: </application> 을 찾지 못해서 AdMob 앱 ID를 넣지 못했어요');
    }
  } else {
    console.log('이미 AdMob 앱 ID가 있어요');
  }
}

// 5) 안드로이드 앱 링크: 도전장 주소를 누르면 앱이 바로 열린다.
//    ※ 인증 파일(assetlinks.json)이 https://kimdonghun22.github.io/.well-known/ 에 올라가 있어야 '확인된 링크'가 된다.
//    ※ 개인정보 처리방침(/monster-cutting-privacy/)처럼 게임 주소가 아닌 링크는 앱이 가로채지 않도록 게임 경로만 지정한다.
{
  const mf = 'android/app/src/main/AndroidManifest.xml';
  let m = readFileSync(mf, 'utf8');
  if (!m.includes('android:autoVerify')) {
    const filter =
`            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="kimdonghun22.github.io" android:pathPrefix="/Monster-Cutting_game" />
            </intent-filter>
`;
    // MainActivity 안의 마지막 </intent-filter> 바로 뒤에 넣는다
    const idx = m.indexOf('</intent-filter>');
    if (idx >= 0) {
      const end = idx + '</intent-filter>'.length;
      m = m.slice(0, end) + '\n\n' + filter.replace(/\n$/, '') + m.slice(end);
      writeFileSync(mf, m);
      console.log('도전장 링크(앱 링크) 설정을 넣었어요');
    } else {
      throw new Error('MainActivity의 intent-filter를 찾지 못해서 앱 링크 설정을 넣지 못했어요');
    }
  } else {
    console.log('이미 앱 링크 설정이 있어요');
  }
}
