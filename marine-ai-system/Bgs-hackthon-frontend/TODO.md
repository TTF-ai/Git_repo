# ML Model User Pages - Implementation Plan

## Completed ✅
- [x] Install axios dependency
- [x] Create ArjunPage.jsx (Vessel Anomaly Detection)
- [x] Create RajanPage.jsx (Fish Stock Prediction)
- [x] Create KavithaPage.jsx (Coral Bleaching Alert)
- [x] Create SelviPage.jsx (Mangrove Change Detection)

## Next Steps ⏳
- [x] Add routes to src/App.jsx: /arjun, /rajan, /kavitha, /selvi
- [x] Add navigation links to src/components/Layout.jsx sidebar
- [x] Backend integration (separate repo): FastAPI endpoints
  - /arjun/predict POST (Isolation Forest)
  - /rajan/predict POST (XGBoost)
  - /kavitha/predict POST (rule-based)
  - /selvi/detect GET (NDVI)
- [x] Load ML models (.pkl files) in backend
- [x] Test end-to-end predictions
- [ ] Deploy & share

## Commands to run:
```
npm install axios
npm run dev
```

