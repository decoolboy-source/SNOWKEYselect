// ============================================================================
// Equipment database — Flake Ice Machines (Snowkey), Ice Generators (GENEGLACE),
// Plate Heat Exchangers (Thermowave thermolineVario)
// All figures transcribed directly from manufacturer catalogues supplied by the user.
// ============================================================================
// Snowkey — tách từ EEselect ngày 2026-11-26.
// ============================================================================

const DATABASE = {
 "brands": [
  {
   "id": "snowkey",
   "name": "Snowkey",
   "fullName": "Fujian Snowman — Snowkey Flake Ice",
   "color": "#1e88c7",
   "productLines": [
    {
     "id": "evaporator",
     "name": "Bốc hơi đá vảy (Flake Ice Evaporator) — Series S",
     "kind": "capacity",
     "reqTemplate": "ice",
     "capacityField": "capacity",
     "capacityUnit": "kg",
     "capacityLabel": "Công suất (kg)",
     "note": "Chỉ phần evaporator (không kèm dàn ngưng/máy nén).",
     "models": [
      {
       "model": "F050S",
       "capacity": 500,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 96,
       "diameter": 478,
       "height": 599,
       "refCapacity": 2374
      },
      {
       "model": "F075S",
       "capacity": 750,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 104,
       "diameter": 478,
       "height": 644,
       "refCapacity": 3560
      },
      {
       "model": "F10S",
       "capacity": 1000,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 108,
       "diameter": 478,
       "height": 785,
       "refCapacity": 4747
      },
      {
       "model": "F12S",
       "capacity": 1200,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 108,
       "diameter": 478,
       "height": 785,
       "refCapacity": 5696
      },
      {
       "model": "F16S",
       "capacity": 1600,
       "evapTemp": -20,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 208,
       "diameter": 650,
       "height": 894,
       "refCapacity": 7595
      },
      {
       "model": "F20S",
       "capacity": 2000,
       "evapTemp": -20,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 220,
       "diameter": 650,
       "height": 969,
       "refCapacity": 9494
      },
      {
       "model": "F25S",
       "capacity": 2500,
       "evapTemp": -20,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 230,
       "diameter": 650,
       "height": 1029,
       "refCapacity": 11868
      },
      {
       "model": "F30S",
       "capacity": 3000,
       "evapTemp": -21,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 240,
       "diameter": 650,
       "height": 1084,
       "refCapacity": 14241
      },
      {
       "model": "F40S",
       "capacity": 4000,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "waterPipe": "1/2\"",
       "overflowPipe": "1/2\"",
       "drainPipe": "1/2\"",
       "netWeight": 240,
       "diameter": 650,
       "height": 1084,
       "refCapacity": 18988
      },
      {
       "model": "F50S",
       "capacity": 5000,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.125,
       "waterPipe": "1/2\"",
       "overflowPipe": "3/4\"",
       "drainPipe": "3/4\"",
       "netWeight": 550,
       "diameter": 920,
       "height": 1331,
       "refCapacity": 23735
      },
      {
       "model": "F60S",
       "capacity": 6000,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.125,
       "waterPipe": "1/2\"",
       "overflowPipe": "3/4\"",
       "drainPipe": "3/4\"",
       "netWeight": 550,
       "diameter": 920,
       "height": 1331,
       "refCapacity": 28482
      },
      {
       "model": "F80S",
       "capacity": 8000,
       "evapTemp": -22,
       "reducerPower": 0.55,
       "pumpPower": 0.25,
       "waterPipe": "3/4\"",
       "overflowPipe": "3/4\"",
       "drainPipe": "3/4\"",
       "netWeight": 830,
       "diameter": 1160,
       "height": 1586,
       "refCapacity": 37976
      },
      {
       "model": "F100S",
       "capacity": 10000,
       "evapTemp": -22,
       "reducerPower": 0.75,
       "pumpPower": 0.25,
       "waterPipe": "3/4\"",
       "overflowPipe": "3/4\"",
       "drainPipe": "3/4\"",
       "netWeight": 980,
       "diameter": 1160,
       "height": 1846,
       "refCapacity": 47470
      },
      {
       "model": "F150S",
       "capacity": 15000,
       "evapTemp": -23,
       "reducerPower": 0.75,
       "pumpPower": 0.4,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 1690,
       "diameter": 1462,
       "height": 2080,
       "refCapacity": 71205
      },
      {
       "model": "F200S",
       "capacity": 20000,
       "evapTemp": -23,
       "reducerPower": 1.1,
       "pumpPower": 0.4,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 2634,
       "diameter": 1600,
       "height": 2744,
       "refCapacity": 94940
      },
      {
       "model": "F250S",
       "capacity": 25000,
       "evapTemp": -24,
       "reducerPower": 1.1,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 3588,
       "diameter": 1990,
       "height": 2887,
       "refCapacity": 118675
      },
      {
       "model": "F300S",
       "capacity": 30000,
       "evapTemp": -24,
       "reducerPower": 1.1,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 3980,
       "diameter": 1990,
       "height": 3027,
       "refCapacity": 142410
      },
      {
       "model": "F350S",
       "capacity": 35000,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 4500,
       "diameter": 2337,
       "height": 3071,
       "refCapacity": 166145
      },
      {
       "model": "F400S",
       "capacity": 40000,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 5400,
       "diameter": 2337,
       "height": 3371,
       "refCapacity": 189880
      },
      {
       "model": "F450S",
       "capacity": 45000,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 5400,
       "diameter": 2337,
       "height": 3371,
       "refCapacity": 213615
      },
      {
       "model": "F600S",
       "capacity": 60000,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "waterPipe": "3/4\"x2",
       "overflowPipe": "1-1/4\"",
       "drainPipe": "1-1/4\"",
       "netWeight": 6700,
       "diameter": 2337,
       "height": 3787,
       "refCapacity": 284820
      }
     ]
    },
    {
     "id": "machine",
     "name": "Máy đá vảy hoàn chỉnh (Complete Machine)",
     "kind": "capacity",
     "reqTemplate": "ice",
     "capacityField": "capacity",
     "capacityUnit": "kg/ngày",
     "capacityLabel": "Công suất thiết kế (kg/ngày)",
     "note": "Bao gồm evaporator + cụm máy nén (Freon hoặc Ammonia tuỳ quy mô).",
     "models": [
      {
       "model": "F050",
       "capacity": 500,
       "refCapacity": 2374,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "compressor": "3HP",
       "netWeight": 200,
       "dims": "1200x735x639"
      },
      {
       "model": "F075",
       "capacity": 750,
       "refCapacity": 3560,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "compressor": "4HP",
       "netWeight": 228,
       "dims": "1200x735x684"
      },
      {
       "model": "F10",
       "capacity": 1000,
       "refCapacity": 4747,
       "evapTemp": -20,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "compressor": "4HP",
       "netWeight": 242,
       "dims": "1200x735x825"
      },
      {
       "model": "F12",
       "capacity": 1200,
       "refCapacity": 5696,
       "evapTemp": -22,
       "reducerPower": 0.18,
       "pumpPower": 0.014,
       "compressor": "5HP",
       "netWeight": 256,
       "dims": "1410x955x825"
      },
      {
       "model": "F16",
       "capacity": 1600,
       "refCapacity": 7595,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "compressor": "5HP",
       "netWeight": 378,
       "dims": "1490x1180x934"
      },
      {
       "model": "F20",
       "capacity": 2000,
       "refCapacity": 9494,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "compressor": "6HP",
       "netWeight": 418,
       "dims": "1490x1180x1009"
      },
      {
       "model": "F25",
       "capacity": 2500,
       "refCapacity": 11868,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "compressor": "8HP",
       "netWeight": 398,
       "dims": "1490x1180x1069"
      },
      {
       "model": "F30",
       "capacity": 3000,
       "refCapacity": 14241,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "compressor": "12HP",
       "netWeight": 1022,
       "dims": "2000x1650x1382"
      },
      {
       "model": "F40",
       "capacity": 4000,
       "refCapacity": 18988,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.025,
       "compressor": "20HP",
       "netWeight": 1117,
       "dims": "2100x1700x1382"
      },
      {
       "model": "F50",
       "capacity": 5000,
       "refCapacity": 23735,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.125,
       "compressor": "25HP",
       "netWeight": 1168,
       "dims": "2350x1675x1471"
      },
      {
       "model": "F60",
       "capacity": 6000,
       "refCapacity": 28482,
       "evapTemp": -22,
       "reducerPower": 0.37,
       "pumpPower": 0.125,
       "compressor": "30HP",
       "netWeight": 1168,
       "dims": "2350x1675x1471"
      },
      {
       "model": "F80",
       "capacity": 8000,
       "refCapacity": 37976,
       "evapTemp": -22,
       "reducerPower": 0.55,
       "pumpPower": 0.25,
       "compressor": "40HP",
       "netWeight": 1506,
       "dims": "2600x1740x1851"
      },
      {
       "model": "F100",
       "capacity": 10000,
       "refCapacity": 47470,
       "evapTemp": -23,
       "reducerPower": 0.75,
       "pumpPower": 0.25,
       "compressor": "50HP",
       "netWeight": 1742,
       "dims": "3267x1950x2006"
      },
      {
       "model": "F150",
       "capacity": 15000,
       "refCapacity": 71205,
       "evapTemp": -23,
       "reducerPower": 0.75,
       "pumpPower": 0.4,
       "compressor": "60HP",
       "netWeight": 3200,
       "dims": "3350x1750x2260"
      },
      {
       "model": "F200",
       "capacity": 20000,
       "refCapacity": 94940,
       "evapTemp": -23,
       "reducerPower": 1.1,
       "pumpPower": 0.4,
       "compressor": "75HP",
       "netWeight": 5200,
       "dims": "3500x2100x2954"
      },
      {
       "model": "F250",
       "capacity": 25000,
       "refCapacity": 118675,
       "evapTemp": -24,
       "reducerPower": 1.1,
       "pumpPower": 0.75,
       "compressor": "100HP",
       "netWeight": 7000,
       "dims": "4500x2050x3137"
      },
      {
       "model": "F300",
       "capacity": 30000,
       "refCapacity": 142410,
       "evapTemp": -25,
       "reducerPower": 1.1,
       "pumpPower": 0.75,
       "compressor": "120HP",
       "netWeight": 7500,
       "dims": "4500x2050x3277"
      },
      {
       "model": "F350",
       "capacity": 35000,
       "refCapacity": 166145,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "compressor": "150HP",
       "netWeight": 9660,
       "dims": "5200x2360x3331"
      },
      {
       "model": "F400",
       "capacity": 40000,
       "refCapacity": 189880,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "compressor": "210HP",
       "netWeight": 11000,
       "dims": "5500x2360x3661"
      },
      {
       "model": "F600",
       "capacity": 60000,
       "refCapacity": 284820,
       "evapTemp": -25,
       "reducerPower": 1.5,
       "pumpPower": 0.75,
       "compressor": "280HP",
       "netWeight": 14000,
       "dims": "6400x2360x4307"
      }
     ]
    },
    {
     "id": "onboard",
     "name": "Máy đá vảy lắp trên tàu (On-board — SFM)",
     "kind": "capacity",
     "reqTemplate": "ice",
     "capacityField": "capacity",
     "capacityUnit": "kg/ngày",
     "capacityLabel": "Công suất tiêu chuẩn (kg/ngày)",
     "note": "Dùng nước biển. Ice thickness 1.5-2.2mm, ~-10°C.",
     "models": [
      {
       "model": "SFM075",
       "capacity": 750,
       "compressor": "4HP",
       "reducerPower": 0.18,
       "pumpPower": 0.026,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM10",
       "capacity": 1000,
       "compressor": "5HP",
       "reducerPower": 0.18,
       "pumpPower": 0.026,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM16",
       "capacity": 1600,
       "compressor": "9HP",
       "reducerPower": 0.37,
       "pumpPower": 0.04,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM20",
       "capacity": 2000,
       "compressor": "14HP",
       "reducerPower": 0.37,
       "pumpPower": 0.04,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM30",
       "capacity": 3000,
       "compressor": "18HP",
       "reducerPower": 0.37,
       "pumpPower": 0.09,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM50",
       "capacity": 5000,
       "compressor": "34HP",
       "reducerPower": 0.55,
       "pumpPower": 0.13,
       "refrigerant": "R404A/R507A/R22"
      },
      {
       "model": "SFM75",
       "capacity": 7500,
       "compressor": "44HP",
       "reducerPower": 0.75,
       "pumpPower": 0.26,
       "refrigerant": "R404A/R507A/R22"
      }
     ]
    },
    {
     "id": "storage-rake",
     "name": "Silo trữ đá — Rake Method (AIS)",
     "kind": "capacity",
     "capacityField": "capacityTons",
     "capacityUnit": "tấn",
     "capacityLabel": "Sức chứa (tấn)",
     "note": "Cào đá kiểu xích, giữ nhiệt -5~-8°C.",
     "models": [
      {
       "model": "AIS8",
       "capacityTons": 7,
       "type": "Containerized",
       "length": 6058,
       "width": 2438,
       "height": 2896,
       "netWeightTons": 7.5
      },
      {
       "model": "AIS18",
       "capacityTons": 15,
       "type": "Containerized",
       "length": 12192,
       "width": 2438,
       "height": 2591,
       "netWeightTons": 12.3
      },
      {
       "model": "AIS23",
       "capacityTons": 18,
       "type": "Containerized",
       "length": 12192,
       "width": 2438,
       "height": 2896,
       "netWeightTons": 13.6
      },
      {
       "model": "AIS35",
       "capacityTons": 35,
       "type": "Combined",
       "length": 12192,
       "width": 3530,
       "height": 3715,
       "netWeightTons": 20.4
      },
      {
       "model": "AIS40",
       "capacityTons": 40,
       "type": "Combined",
       "length": 12192,
       "width": 4130,
       "height": 3715,
       "netWeightTons": 22.4
      },
      {
       "model": "AIS50",
       "capacityTons": 50,
       "type": "Combined",
       "length": 12192,
       "width": 4130,
       "height": 4195,
       "netWeightTons": 23.3
      },
      {
       "model": "AIS50S",
       "capacityTons": 50,
       "type": "Combined",
       "length": 12192,
       "width": 5191,
       "height": 3565,
       "netWeightTons": 25.3
      },
      {
       "model": "AIS60",
       "capacityTons": 60,
       "type": "Combined",
       "length": 12192,
       "width": 5191,
       "height": 3965,
       "netWeightTons": 26.1
      },
      {
       "model": "AIS65",
       "capacityTons": 65,
       "type": "Combined",
       "length": 12192,
       "width": 5191,
       "height": 4195,
       "netWeightTons": 26.6
      },
      {
       "model": "AIS70",
       "capacityTons": 70,
       "type": "Combined",
       "length": 15000,
       "width": 5191,
       "height": 4865,
       "netWeightTons": 28.3
      },
      {
       "model": "AIS80",
       "capacityTons": 80,
       "type": "Combined",
       "length": 12192,
       "width": 5191,
       "height": 4965,
       "netWeightTons": 38.1
      },
      {
       "model": "AIS100",
       "capacityTons": 100,
       "type": "Combined",
       "length": 15000,
       "width": 5291,
       "height": 6005,
       "netWeightTons": 41.5
      },
      {
       "model": "AIS120",
       "capacityTons": 120,
       "type": "Combined",
       "length": 15100,
       "width": 5291,
       "height": 6005,
       "netWeightTons": 53.5
      },
      {
       "model": "AIS150",
       "capacityTons": 150,
       "type": "Combined",
       "length": 15100,
       "width": 5291,
       "height": 6965,
       "netWeightTons": 56.7
      }
     ]
    },
    {
     "id": "storage-pedrail",
     "name": "Silo trữ đá — Pedrail-type (BIS)",
     "kind": "capacity",
     "capacityField": "capacityTons",
     "capacityUnit": "tấn",
     "capacityLabel": "Sức chứa (tấn)",
     "note": "Băng tải đáy kiểu \"first in first out\", giữ nhiệt -7~15°C.",
     "models": [
      {
       "model": "BIS40",
       "capacityTons": 40,
       "type": "Combined",
       "length": 12470,
       "width": 4700,
       "height": 4540,
       "netWeightTons": 19
      },
      {
       "model": "BIS50",
       "capacityTons": 50,
       "type": "Combined",
       "length": 12470,
       "width": 4700,
       "height": 5090,
       "netWeightTons": 21
      },
      {
       "model": "BIS60",
       "capacityTons": 60,
       "type": "Combined",
       "length": 12470,
       "width": 4700,
       "height": 5640,
       "netWeightTons": 24
      },
      {
       "model": "BIS80",
       "capacityTons": 80,
       "type": "Combined",
       "length": 12470,
       "width": 4700,
       "height": 6740,
       "netWeightTons": 26
      },
      {
       "model": "BIS100",
       "capacityTons": 100,
       "type": "Combined",
       "length": 12470,
       "width": 4700,
       "height": 7840,
       "netWeightTons": 39
      }
     ]
    },
    {
     "id": "storage-screw",
     "name": "Silo trữ đá — Screw type (CIS)",
     "kind": "capacity",
     "capacityField": "capacityTons",
     "capacityUnit": "tấn",
     "capacityLabel": "Sức chứa (tấn)",
     "note": "Dành cho quy mô nhỏ, cấu trúc modular.",
     "models": [
      {
       "model": "CIS2",
       "capacityTons": 2,
       "length": 3925,
       "width": 2085,
       "height": 2535
      },
      {
       "model": "CIS3",
       "capacityTons": 3,
       "length": 3925,
       "width": 2085,
       "height": 3130
      },
      {
       "model": "CIS5",
       "capacityTons": 5,
       "length": 3925,
       "width": 2085,
       "height": 4020
      },
      {
       "model": "CIS10",
       "capacityTons": 10,
       "length": 3925,
       "width": 2895,
       "height": 4320
      }
     ]
    },
    {
     "id": "storage-orbital",
     "name": "Silo trữ đá — Orbital type (DIS)",
     "kind": "capacity",
     "capacityField": "capacityTons",
     "capacityUnit": "tấn",
     "capacityLabel": "Sức chứa (tấn)",
     "note": "Không cần hệ thống làm lạnh riêng, trữ được tới 5 ngày.",
     "models": [
      {
       "model": "DIS2",
       "capacityTons": 2,
       "diameter": 2247,
       "height": 1500,
       "footprint": "1900x1900"
      },
      {
       "model": "DIS3.5",
       "capacityTons": 3.5,
       "diameter": 2247,
       "height": 2100,
       "footprint": "2420x2420"
      },
      {
       "model": "DIS5",
       "capacityTons": 5,
       "diameter": 3100,
       "height": 1600,
       "footprint": "3100x3100"
      },
      {
       "model": "DIS10",
       "capacityTons": 10,
       "diameter": 3100,
       "height": 3000,
       "footprint": "3428x3428"
      }
     ]
    },
    {
     "id": "delivery-screw",
     "name": "Hệ thống vận chuyển vít tải (TSL)",
     "kind": "capacity",
     "capacityField": "capacity",
     "capacityUnit": "tấn/giờ",
     "capacityLabel": "Công suất vận chuyển (tấn/giờ)",
     "note": "Kinh tế cho khoảng cách ngắn (≤2 điểm đến), góc nghiêng 30-90°. Công suất motor 5.5-7.5kW tuỳ chiều dài (6/8/10/12m).",
     "models": [
      {
       "model": "TSL12",
       "capacity": 12,
       "screwDiameter": 323,
       "speedRange": "72 r/min",
       "lengthOptions": "6/8/10/12 m",
       "powerRange": "5.5-7.5 kW"
      },
      {
       "model": "TSL14",
       "capacity": 14,
       "screwDiameter": 323,
       "speedRange": "85 r/min",
       "lengthOptions": "6/8/10/12 m",
       "powerRange": "5.5-7.5 kW"
      },
      {
       "model": "TSL16",
       "capacity": 16,
       "screwDiameter": 323,
       "speedRange": "91 r/min",
       "lengthOptions": "6/8/10/12 m",
       "powerRange": "5.5-7.5 kW"
      },
      {
       "model": "TSL20",
       "capacity": 20,
       "screwDiameter": 323,
       "speedRange": "116 r/min",
       "lengthOptions": "6/8/10/12 m",
       "powerRange": "5.5-7.5 kW"
      },
      {
       "model": "TSL25",
       "capacity": 25,
       "screwDiameter": 323,
       "speedRange": "145 r/min",
       "lengthOptions": "6/8/10/12 m",
       "powerRange": "5.5-7.5 kW"
      }
     ]
    },
    {
     "id": "delivery-pneumatic",
     "name": "Hệ thống vận chuyển khí nén (ID)",
     "kind": "capacity",
     "capacityField": "capacity",
     "capacityUnit": "tấn/giờ",
     "capacityLabel": "Công suất vận chuyển (tấn/giờ)",
     "note": "Dùng khi cần giao đá tới nhiều điểm hoặc khoảng cách xa (tối đa 200m ngang, 25m đứng).",
     "models": [
      {
       "model": "ID6A",
       "capacity": 6,
       "farthestDistance": 200,
       "maxVertHeight": 20,
       "pipeDiameter": 100
      },
      {
       "model": "ID10A",
       "capacity": 10,
       "farthestDistance": 200,
       "maxVertHeight": 20,
       "pipeDiameter": 100
      },
      {
       "model": "ID12A",
       "capacity": 12,
       "farthestDistance": 200,
       "maxVertHeight": 20,
       "pipeDiameter": 125
      },
      {
       "model": "ID15A",
       "capacity": 15,
       "farthestDistance": 180,
       "maxVertHeight": 20,
       "pipeDiameter": 150
      },
      {
       "model": "ID18A",
       "capacity": 18,
       "farthestDistance": 160,
       "maxVertHeight": 20,
       "pipeDiameter": 150
      },
      {
       "model": "ID20A",
       "capacity": 20,
       "farthestDistance": 160,
       "maxVertHeight": 20,
       "pipeDiameter": 150
      },
      {
       "model": "ID25A",
       "capacity": 25,
       "farthestDistance": 150,
       "maxVertHeight": 20,
       "pipeDiameter": 150
      },
      {
       "model": "ID30A",
       "capacity": 30,
       "farthestDistance": 150,
       "maxVertHeight": 20,
       "pipeDiameter": 185
      },
      {
       "model": "ID45A",
       "capacity": 45,
       "farthestDistance": 100,
       "maxVertHeight": 20,
       "pipeDiameter": 185
      }
     ]
    },
    {
     "id": "weighing-screw",
     "name": "Cân đá vít tải (LWT)",
     "kind": "capacity",
     "capacityField": "capacity",
     "capacityUnit": "kg",
     "capacityLabel": "Sức chứa cân (kg)",
     "models": [
      {
       "model": "LWT200",
       "capacity": 200,
       "a": 2230,
       "b": 540,
       "c": 1360,
       "d": 1000,
       "e": 1000,
       "motorPower": 1.5
      },
      {
       "model": "LWT250",
       "capacity": 250,
       "a": 2230,
       "b": 540,
       "c": 1460,
       "d": 1100,
       "e": 1100,
       "motorPower": 1.5
      },
      {
       "model": "LWT300",
       "capacity": 300,
       "a": 2230,
       "b": 540,
       "c": 1460,
       "d": 1000,
       "e": 1100,
       "motorPower": 1.5
      },
      {
       "model": "LWT400",
       "capacity": 400,
       "a": 2479,
       "b": 540,
       "c": 1460,
       "d": 1350,
       "e": 1100,
       "motorPower": 1.5
      },
      {
       "model": "LWT500",
       "capacity": 500,
       "a": 2479,
       "b": 540,
       "c": 1700,
       "d": 1350,
       "e": 1350,
       "motorPower": 1.5
      }
     ]
    },
    {
     "id": "weighing-funnel",
     "name": "Cân đá khí nén dạng phễu (QWT)",
     "kind": "capacity",
     "capacityField": "capacity",
     "capacityUnit": "kg",
     "capacityLabel": "Sức chứa cân (kg)",
     "models": [
      {
       "model": "QWT200",
       "capacity": 200,
       "a": 804,
       "b": 724,
       "c": 1300,
       "d": 754,
       "e": 525
      },
      {
       "model": "QWT250",
       "capacity": 250,
       "a": 804,
       "b": 804,
       "c": 1400,
       "d": 754,
       "e": 605
      },
      {
       "model": "QWT300",
       "capacity": 300,
       "a": 804,
       "b": 804,
       "c": 1630,
       "d": 754,
       "e": 605
      },
      {
       "model": "QWT350",
       "capacity": 350,
       "a": 854,
       "b": 804,
       "c": 1730,
       "d": 804,
       "e": 605
      },
      {
       "model": "QWT400",
       "capacity": 400,
       "a": 904,
       "b": 804,
       "c": 1820,
       "d": 854,
       "e": 605
      },
      {
       "model": "QWT500",
       "capacity": 500,
       "a": 1004,
       "b": 804,
       "c": 1970,
       "d": 954,
       "e": 605
      },
      {
       "model": "QWT800",
       "capacity": 800,
       "a": 1354,
       "b": 804,
       "c": 2180,
       "d": 1454,
       "e": 705
      },
      {
       "model": "QWT1000",
       "capacity": 1000,
       "a": 1504,
       "b": 904,
       "c": 2180,
       "d": 1454,
       "e": 705
      }
     ]
    }
   ]
  }
 ]
};
