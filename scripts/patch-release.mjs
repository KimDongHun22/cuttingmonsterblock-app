// 구글 플레이에 올릴 '출시용 앱 번들(AAB)'을 만들기 위한 설정을 덧붙이는 스크립트예요.
// (시험용 APK 만들기는 이 파일을 쓰지 않아서 그대로 돌아가요)
// 하는 일:
//   1) 앱 버전 번호 지정 (versionCode = 구글 플레이가 보는 번호, 올릴 때마다 반드시 커져야 해요 / versionName = 사용자에게 보이는 이름)
//   2) 업로드 키(서명 키)로 앱 번들에 서명
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'android/app/build.gradle';
let g = readFileSync(file, 'utf8');

const code = process.env.VERSION_CODE || '1';
const name = process.env.VERSION_NAME || '1.0';
if (!/^\d+$/.test(code)) throw new Error('VERSION_CODE 는 숫자여야 해요: ' + code);
if (!/^[0-9A-Za-z._-]+$/.test(name)) throw new Error('VERSION_NAME 에 쓸 수 없는 글자가 있어요: ' + name);

// 1) 버전
g = g.replace(/versionCode\s+\d+/, `versionCode ${code}`);
g = g.replace(/versionName\s+"[^"]*"/, `versionName "${name}"`);

// 2) 서명 (비밀번호는 파일에 적지 않고, 실행할 때 환경변수로만 받아요)
if (!g.includes('signingConfigs')) {
  const signing = `
    signingConfigs {
        release {
            storeFile file(System.getenv("UPLOAD_KEYSTORE_PATH") ?: "upload-keystore.p12")
            storePassword System.getenv("UPLOAD_KEYSTORE_PASSWORD")
            keyAlias "upload"
            keyPassword System.getenv("UPLOAD_KEYSTORE_PASSWORD")
        }
    }
    buildTypes {`;
  g = g.replace(/\n    buildTypes \{/, signing);
  g = g.replace(/release \{\n(\s+)minifyEnabled false/, 'release {\n$1signingConfig signingConfigs.release\n$1minifyEnabled false');
}
writeFileSync(file, g);

if (!g.includes('signingConfig signingConfigs.release')) throw new Error('서명 설정을 넣지 못했어요 (build.gradle 모양이 달라졌을 수 있어요)');
console.log(`버전 ${name} (번호 ${code}) 과 서명 설정을 넣었어요`);
