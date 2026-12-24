# 지구 이상·특이현상 지도

평소와 달라진 이상현상 21가지와 그 지역의 조건 때문에 생기는 특이현상 27가지를 3D 지구본에서 눌러 보며 배우는 사이트입니다. 핀을 누르면 원리를 보여 주는 입체 모형과 자세한 설명이 나오고, 42곳은 실제 위성사진 속 장소까지 들어가 볼 수 있습니다. 엘니뇨, 열돔, 제주 소용돌이 구름 등 9가지는 그 일이 일어난 날의 NASA 관측 자료를 볼 수 있습니다.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 구성과 디자인 |
| `data.js` | 현상 26가지의 기본 설명과 출처 |
| `detail.js` | 추가 현상 22가지와, 48가지 전체의 수치·기록·오해·탐구 질문 |
| `app.js` | 현상 찾기 메뉴(검색, 분포도, 분류별·지역별 목록), 설명 패널, 엘니뇨 모형 |
| `realmap.js` | 실제 위성지도 지구본 |
| `places.js` | 지역 묶음, 실제 장소, 사진 위에 짚어 줄 곳, 그날의 NASA 관측 자료 |
| `effects.js` | 현상별 입체 모형(지형, 물, 구름, 연기, 불) |
| `models.js` | 모형을 지구본에 올리는 부분과 핀 |
| `globe.js` | 지도 서버를 쓸 수 없을 때 나오는 예비용 지구본 |
| `earth.jpg` | 위성사진이 늦을 때 먼저 보여 주는 작은 지구 그림(NASA Blue Marble) |
| `logo.webp`, `icon.svg` | 제목 옆 입체 로고(NASA Blue Marble로 그림)와 탭 아이콘 |
| `icons/` | 메뉴와 설명 창에 쓰는 분류별 입체 아이콘 다섯 가지 |
| `jeju/index.html` | 제주 소용돌이 구름을 직접 판독하고 풍속과 비교하는 도구. 위 지도 사이트와 따로 쓴다 |
| `tools/version.js` | `index.html`의 js 주소에 버전 값을 붙이는 도구 |

설치나 빌드 없이 `index.html`을 열면 됩니다. 인터넷 연결이 필요합니다.

## js를 고친 뒤

옛 파일이 캐시에 남아 새 화면과 섞이지 않도록, js 주소에는 파일 내용으로 만든 버전 값(`?v=...`)이 붙습니다. js를 고치면 커밋하기 전에 실행하세요.

```
node tools/version.js
```

빠뜨리면 커밋이 막히게 하려면 저장소를 받은 뒤 한 번만 실행하세요.

```
git config core.hooksPath .githooks
```

## 지도 자료와 라이브러리

- [Sentinel-2 cloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020), CC BY-NC-SA 4.0. **비상업적 용도로만 쓸 수 있습니다.**
- NASA GIBS: Blue Marble, MODIS(위성사진, 땅 표면 온도), GHRSST(바다 수온 편차), OMI(오존)
- Mapzen Terrain Tiles (AWS Open Data)
- 지명: [OpenFreeMap](https://openfreemap.org) © OpenMapTiles, © OpenStreetMap 기여자
- MapLibre GL JS, three.js, three-globe(예비용 지구 그림), D3, TopoJSON, Datamaps

## 알아 둘 점

- 입체 모형은 원리를 보여 주는 그림이라 크기와 높이가 실제와 다릅니다.
- 현상별 출처는 사이트의 각 설명 아래에 있습니다. 일부 수치는 출처와 대조해 확인하는 중이므로 인용하기 전에 출처에서 확인하세요.
- 엘니뇨 상황은 2026년 12월 10일 NOAA 발표 기준입니다.
