/* Browser-only transport for the GitHub Pages demo. Business rules are inserted by build-pages.cjs. */
(()=>{
  'use strict';
  const reportModel=window.ReportModel;
  const storageKey='sinodis.integrated-demo.v1';
  let state,dirty=false;
  const snapshots=new Map();
  const legacyExamples={
  "companies": [
    {
      "id": "co-xinuo",
      "name": "西诺迪斯食品（上海）有限公司"
    },
    {
      "id": "co-zhiqu",
      "name": "北京致趣科技有限公司"
    }
  ],
  "contacts": [
    {
      "id": "ct-1001",
      "relationId": "REL-0101",
      "name": "周亦宁",
      "customerId": "41081",
      "phone": "138****2406",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7101",
      "unionId": "union_demo_c101"
    },
    {
      "id": "ct-1002",
      "relationId": "REL-0102",
      "name": "林书瑶",
      "customerId": "41082",
      "phone": "139****4812",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7102",
      "unionId": "union_demo_c102",
      "initialLeadId": "LD-5202"
    },
    {
      "id": "ct-1003",
      "relationId": "REL-0103",
      "name": "陈子恒",
      "customerId": "41083",
      "phone": "137****8930",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7103",
      "unionId": "union_demo_c103"
    },
    {
      "id": "ct-1004",
      "relationId": "REL-0104",
      "name": "许安然",
      "customerId": "41084",
      "phone": "136****5168",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7104",
      "unionId": "union_demo_c104"
    },
    {
      "id": "ct-1005",
      "relationId": "REL-0105",
      "name": "程雨薇",
      "customerId": null,
      "phone": "158****7309",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7105",
      "unionId": "union_demo_c105"
    },
    {
      "id": "ct-1006",
      "relationId": "REL-0106",
      "name": "宋远",
      "customerId": "41086",
      "phone": "152****6023",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7106",
      "unionId": "union_demo_c106",
      "simulateWriteFailure": true
    },
    {
      "id": "ct-1007",
      "relationId": "REL-0107",
      "name": "高思远",
      "customerId": "41082",
      "phone": "135****0781",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7102",
      "unionId": "union_demo_j107",
      "initialLeadId": "LD-5202"
    },
    {
      "id": "ct-1008",
      "relationId": "REL-0108",
      "name": "何知夏",
      "customerId": "41088",
      "phone": "150****2105",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7108",
      "unionId": "union_demo_j108"
    },
    {
      "id": "ct-1009",
      "relationId": "REL-0109",
      "name": "叶青禾",
      "customerId": "041089",
      "phone": "188****3760",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7109",
      "unionId": "union_demo_q109"
    },
    {
      "id": "ct-1010",
      "relationId": "REL-0110",
      "name": "沈嘉言",
      "customerId": "42010",
      "phone": "136****2010",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7110",
      "unionId": "union_demo_x110",
      "leadId": "LD-5310",
      "initialLeadId": "LD-5310"
    },
    {
      "id": "ct-1011",
      "relationId": "REL-0111",
      "name": "赵以宁",
      "customerId": "42011",
      "phone": "150****2011",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7111",
      "unionId": "union_demo_x111",
      "leadId": "LD-5311",
      "initialLeadId": null
    },
    {
      "id": "ct-1012",
      "relationId": "REL-0112",
      "name": "田雨桐",
      "customerId": "42012",
      "phone": "155****2012",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7112",
      "unionId": "union_demo_x112",
      "leadId": "LD-5312",
      "initialLeadId": null
    },
    {
      "id": "ct-1013",
      "relationId": "REL-0113",
      "name": "唐思齐",
      "customerId": "42013",
      "phone": "177****2013",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7113",
      "unionId": "union_demo_x113",
      "leadId": "LD-5313",
      "initialLeadId": "LD-5313"
    },
    {
      "id": "ct-1014",
      "relationId": "REL-0114",
      "name": "蒋清越",
      "customerId": "42014",
      "phone": "186****2014",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7114",
      "unionId": "union_demo_x114",
      "leadId": "LD-5314",
      "initialLeadId": null
    },
    {
      "id": "ct-1015",
      "relationId": "REL-0115",
      "name": "韩星河",
      "customerId": "42015",
      "phone": "199****2015",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7115",
      "unionId": "union_demo_x115",
      "leadId": "LD-5315",
      "initialLeadId": null
    },
    {
      "id": "ct-1016",
      "relationId": "REL-0116",
      "name": "邵知远",
      "customerId": "42016",
      "phone": "130****2016",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7116",
      "unionId": "union_demo_x116",
      "leadId": "LD-5316",
      "initialLeadId": "LD-5316"
    },
    {
      "id": "ct-1017",
      "relationId": "REL-0117",
      "name": "罗悦然",
      "customerId": "42017",
      "phone": "133****2017",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7117",
      "unionId": "union_demo_x117",
      "leadId": "LD-5317",
      "initialLeadId": null
    },
    {
      "id": "ct-1018",
      "relationId": "REL-0118",
      "name": "苏向晚",
      "customerId": "42018",
      "phone": "136****2018",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7118",
      "unionId": "union_demo_x118",
      "leadId": "LD-5318",
      "initialLeadId": null
    },
    {
      "id": "ct-1019",
      "relationId": "REL-0119",
      "name": "林言舟",
      "customerId": "42019",
      "phone": "150****2019",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7119",
      "unionId": "union_demo_x119",
      "leadId": "LD-5319",
      "initialLeadId": "LD-5319"
    },
    {
      "id": "ct-1020",
      "relationId": "REL-0120",
      "name": "傅佳音",
      "customerId": "42020",
      "phone": "155****2020",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7120",
      "unionId": "union_demo_x120",
      "leadId": "LD-5320",
      "initialLeadId": null
    },
    {
      "id": "ct-1021",
      "relationId": "REL-0121",
      "name": "姚晨曦",
      "customerId": "42021",
      "phone": "177****2021",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7121",
      "unionId": "union_demo_x121",
      "leadId": "LD-5321",
      "initialLeadId": null
    },
    {
      "id": "ct-1022",
      "relationId": "REL-0122",
      "name": "潘景行",
      "customerId": "42022",
      "phone": "186****2022",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7122",
      "unionId": "union_demo_x122",
      "leadId": "LD-5322",
      "initialLeadId": "LD-5322"
    },
    {
      "id": "ct-1023",
      "relationId": "REL-0123",
      "name": "程云舒",
      "customerId": "42023",
      "phone": "199****2023",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7123",
      "unionId": "union_demo_x123",
      "leadId": "LD-5323",
      "initialLeadId": null
    },
    {
      "id": "ct-1024",
      "relationId": "REL-0124",
      "name": "顾清扬",
      "customerId": "42024",
      "phone": "130****2024",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7124",
      "unionId": "union_demo_x124",
      "leadId": "LD-5324",
      "initialLeadId": null
    },
    {
      "id": "ct-1025",
      "relationId": "REL-0125",
      "name": "彭之航",
      "customerId": "42025",
      "phone": "133****2025",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7125",
      "unionId": "union_demo_x125",
      "leadId": "LD-5325",
      "initialLeadId": "LD-5325"
    },
    {
      "id": "ct-1026",
      "relationId": "REL-0126",
      "name": "魏嘉树",
      "customerId": "42026",
      "phone": "136****2026",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7126",
      "unionId": "union_demo_x126",
      "leadId": "LD-5326",
      "initialLeadId": null
    },
    {
      "id": "ct-1027",
      "relationId": "REL-0127",
      "name": "冯雪晴",
      "customerId": "42027",
      "phone": "150****2027",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7127",
      "unionId": "union_demo_x127",
      "leadId": "LD-5327",
      "initialLeadId": null
    },
    {
      "id": "ct-1028",
      "relationId": "REL-0128",
      "name": "谢明哲",
      "customerId": "42028",
      "phone": "155****2028",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7128",
      "unionId": "union_demo_x128",
      "leadId": "LD-5328",
      "initialLeadId": "LD-5328"
    },
    {
      "id": "ct-1029",
      "relationId": "REL-0129",
      "name": "乔可欣",
      "customerId": "42029",
      "phone": "177****2029",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7129",
      "unionId": "union_demo_x129",
      "leadId": "LD-5329",
      "initialLeadId": null
    },
    {
      "id": "ct-1030",
      "relationId": "REL-0130",
      "name": "贺子谦",
      "customerId": "42030",
      "phone": "186****2030",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7130",
      "unionId": "union_demo_x130",
      "leadId": "LD-5330",
      "initialLeadId": null
    },
    {
      "id": "ct-1031",
      "relationId": "REL-0131",
      "name": "陆听澜",
      "customerId": "42031",
      "phone": "199****2031",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7131",
      "unionId": "union_demo_x131",
      "leadId": "LD-5331",
      "initialLeadId": "LD-5331"
    },
    {
      "id": "ct-1032",
      "relationId": "REL-0132",
      "name": "杜若安",
      "customerId": "42032",
      "phone": "130****2032",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7132",
      "unionId": "union_demo_x132",
      "leadId": "LD-5332",
      "initialLeadId": null
    },
    {
      "id": "ct-1033",
      "relationId": "REL-0133",
      "name": "邓语乔",
      "customerId": "42033",
      "phone": "133****2033",
      "companyId": "co-xinuo",
      "oneId": "one_demo_7133",
      "unionId": "union_demo_x133",
      "leadId": "LD-5333",
      "initialLeadId": null
    },
    {
      "id": "ct-1034",
      "relationId": "REL-0134",
      "name": "蒋书宁",
      "customerId": "42034",
      "phone": "136****2034",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7134",
      "unionId": "union_demo_z134",
      "leadId": "LD-5334",
      "initialLeadId": "LD-5334"
    },
    {
      "id": "ct-1035",
      "relationId": "REL-0135",
      "name": "谭一诺",
      "customerId": "42035",
      "phone": "150****2035",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7135",
      "unionId": "union_demo_z135",
      "leadId": "LD-5335",
      "initialLeadId": null
    },
    {
      "id": "ct-1036",
      "relationId": "REL-0136",
      "name": "许景初",
      "customerId": "42036",
      "phone": "155****2036",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7136",
      "unionId": "union_demo_z136",
      "leadId": "LD-5336",
      "initialLeadId": null
    },
    {
      "id": "ct-1037",
      "relationId": "REL-0137",
      "name": "丁月白",
      "customerId": "42037",
      "phone": "177****2037",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7137",
      "unionId": "union_demo_z137",
      "leadId": "LD-5337",
      "initialLeadId": "LD-5337"
    },
    {
      "id": "ct-1038",
      "relationId": "REL-0138",
      "name": "陶然",
      "customerId": "42038",
      "phone": "186****2038",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7138",
      "unionId": "union_demo_z138",
      "leadId": "LD-5338",
      "initialLeadId": null
    },
    {
      "id": "ct-1039",
      "relationId": "REL-0139",
      "name": "邱景明",
      "customerId": "42039",
      "phone": "199****2039",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7139",
      "unionId": "union_demo_z139",
      "leadId": "LD-5339",
      "initialLeadId": null
    },
    {
      "id": "ct-1040",
      "relationId": "REL-0140",
      "name": "宋南栀",
      "customerId": "42040",
      "phone": "130****2040",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7140",
      "unionId": "union_demo_z140",
      "leadId": "LD-5340",
      "initialLeadId": "LD-5340"
    },
    {
      "id": "ct-1041",
      "relationId": "REL-0141",
      "name": "陈嘉禾",
      "customerId": "42041",
      "phone": "133****2041",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7141",
      "unionId": "union_demo_z141",
      "leadId": "LD-5341",
      "initialLeadId": null
    },
    {
      "id": "ct-1042",
      "relationId": "REL-0142",
      "name": "蔡子墨",
      "customerId": "42042",
      "phone": "136****2042",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7142",
      "unionId": "union_demo_z142",
      "leadId": "LD-5342",
      "initialLeadId": null
    },
    {
      "id": "ct-1043",
      "relationId": "REL-0143",
      "name": "余星晴",
      "customerId": "42043",
      "phone": "150****2043",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7143",
      "unionId": "union_demo_z143",
      "leadId": "LD-5343",
      "initialLeadId": "LD-5343"
    },
    {
      "id": "ct-1044",
      "relationId": "REL-0144",
      "name": "卢言初",
      "customerId": "42044",
      "phone": "155****2044",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7144",
      "unionId": "union_demo_z144",
      "leadId": "LD-5344",
      "initialLeadId": null
    },
    {
      "id": "ct-1045",
      "relationId": "REL-0145",
      "name": "顾亦凡",
      "customerId": "42045",
      "phone": "177****2045",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7145",
      "unionId": "union_demo_z145",
      "leadId": "LD-5345",
      "initialLeadId": null
    },
    {
      "id": "ct-1046",
      "relationId": "REL-0146",
      "name": "孟语桐",
      "customerId": "42046",
      "phone": "186****2046",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7146",
      "unionId": "union_demo_z146",
      "leadId": "LD-5346",
      "initialLeadId": "LD-5346"
    },
    {
      "id": "ct-1047",
      "relationId": "REL-0147",
      "name": "唐乐川",
      "customerId": "42047",
      "phone": "199****2047",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7147",
      "unionId": "union_demo_z147",
      "leadId": "LD-5347",
      "initialLeadId": null
    },
    {
      "id": "ct-1048",
      "relationId": "REL-0148",
      "name": "谢思成",
      "customerId": "42048",
      "phone": "130****2048",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7148",
      "unionId": "union_demo_z148",
      "leadId": "LD-5348",
      "initialLeadId": null
    },
    {
      "id": "ct-1049",
      "relationId": "REL-0149",
      "name": "江予希",
      "customerId": "42049",
      "phone": "133****2049",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7149",
      "unionId": "union_demo_z149",
      "leadId": "LD-5349",
      "initialLeadId": "LD-5349"
    },
    {
      "id": "ct-1050",
      "relationId": "REL-0150",
      "name": "胡子越",
      "customerId": "42050",
      "phone": "136****2050",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7150",
      "unionId": "union_demo_z150",
      "leadId": "LD-5350",
      "initialLeadId": null
    },
    {
      "id": "ct-1051",
      "relationId": "REL-0151",
      "name": "周明悦",
      "customerId": "42051",
      "phone": "150****2051",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7151",
      "unionId": "union_demo_z151",
      "leadId": "LD-5351",
      "initialLeadId": null
    },
    {
      "id": "ct-1052",
      "relationId": "REL-0152",
      "name": "樊锦书",
      "customerId": "42052",
      "phone": "155****2052",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7152",
      "unionId": "union_demo_z152",
      "leadId": "LD-5352",
      "initialLeadId": "LD-5352"
    },
    {
      "id": "ct-1053",
      "relationId": "REL-0153",
      "name": "秦向南",
      "customerId": "42053",
      "phone": "177****2053",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7153",
      "unionId": "union_demo_z153",
      "leadId": "LD-5353",
      "initialLeadId": null
    },
    {
      "id": "ct-1054",
      "relationId": "REL-0154",
      "name": "谷小满",
      "customerId": "42054",
      "phone": "186****2054",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7154",
      "unionId": "union_demo_z154",
      "leadId": "LD-5354",
      "initialLeadId": null
    },
    {
      "id": "ct-1055",
      "relationId": "REL-0155",
      "name": "白清欢",
      "customerId": "42055",
      "phone": "199****2055",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7155",
      "unionId": "union_demo_z155",
      "leadId": "LD-5355",
      "initialLeadId": "LD-5355"
    },
    {
      "id": "ct-1056",
      "relationId": "REL-0156",
      "name": "易松远",
      "customerId": "42056",
      "phone": "130****2056",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7156",
      "unionId": "union_demo_z156",
      "leadId": "LD-5356",
      "initialLeadId": null
    },
    {
      "id": "ct-1057",
      "relationId": "REL-0157",
      "name": "袁景宁",
      "customerId": "42057",
      "phone": "133****2057",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7157",
      "unionId": "union_demo_z157",
      "leadId": "LD-5357",
      "initialLeadId": null
    },
    {
      "id": "ct-1058",
      "relationId": "REL-0158",
      "name": "夏星屿",
      "customerId": "42058",
      "phone": "136****2058",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7158",
      "unionId": "union_demo_z158",
      "leadId": "LD-5358",
      "initialLeadId": "LD-5358"
    },
    {
      "id": "ct-1059",
      "relationId": "REL-0159",
      "name": "钟思涵",
      "customerId": "42059",
      "phone": "150****2059",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7159",
      "unionId": "union_demo_z159",
      "leadId": "LD-5359",
      "initialLeadId": null
    },
    {
      "id": "ct-1060",
      "relationId": "REL-0160",
      "name": "梁言溪",
      "customerId": "42060",
      "phone": "155****2060",
      "companyId": "co-zhiqu",
      "oneId": "one_demo_7160",
      "unionId": "union_demo_z160",
      "leadId": "LD-5360",
      "initialLeadId": null
    }
  ],
  "leads": [
    {
      "id": "LD-5201",
      "customerId": "41081"
    },
    {
      "id": "LD-5202",
      "customerId": "41082"
    },
    {
      "id": "LD-5204",
      "customerId": "41084"
    },
    {
      "id": "LD-5205",
      "customerId": "41084"
    },
    {
      "id": "LD-5206",
      "customerId": "41086"
    },
    {
      "id": "LD-5208",
      "customerId": "41088"
    },
    {
      "id": "LD-5209",
      "customerId": "041089"
    },
    {
      "id": "LD-5310",
      "customerId": "42010"
    },
    {
      "id": "LD-5311",
      "customerId": "42011"
    },
    {
      "id": "LD-5312",
      "customerId": "42012"
    },
    {
      "id": "LD-5313",
      "customerId": "42013"
    },
    {
      "id": "LD-5314",
      "customerId": "42014"
    },
    {
      "id": "LD-5315",
      "customerId": "42015"
    },
    {
      "id": "LD-5316",
      "customerId": "42016"
    },
    {
      "id": "LD-5317",
      "customerId": "42017"
    },
    {
      "id": "LD-5318",
      "customerId": "42018"
    },
    {
      "id": "LD-5319",
      "customerId": "42019"
    },
    {
      "id": "LD-5320",
      "customerId": "42020"
    },
    {
      "id": "LD-5321",
      "customerId": "42021"
    },
    {
      "id": "LD-5322",
      "customerId": "42022"
    },
    {
      "id": "LD-5323",
      "customerId": "42023"
    },
    {
      "id": "LD-5324",
      "customerId": "42024"
    },
    {
      "id": "LD-5325",
      "customerId": "42025"
    },
    {
      "id": "LD-5326",
      "customerId": "42026"
    },
    {
      "id": "LD-5327",
      "customerId": "42027"
    },
    {
      "id": "LD-5328",
      "customerId": "42028"
    },
    {
      "id": "LD-5329",
      "customerId": "42029"
    },
    {
      "id": "LD-5330",
      "customerId": "42030"
    },
    {
      "id": "LD-5331",
      "customerId": "42031"
    },
    {
      "id": "LD-5332",
      "customerId": "42032"
    },
    {
      "id": "LD-5333",
      "customerId": "42033"
    },
    {
      "id": "LD-5334",
      "customerId": "42034"
    },
    {
      "id": "LD-5335",
      "customerId": "42035"
    },
    {
      "id": "LD-5336",
      "customerId": "42036"
    },
    {
      "id": "LD-5337",
      "customerId": "42037"
    },
    {
      "id": "LD-5338",
      "customerId": "42038"
    },
    {
      "id": "LD-5339",
      "customerId": "42039"
    },
    {
      "id": "LD-5340",
      "customerId": "42040"
    },
    {
      "id": "LD-5341",
      "customerId": "42041"
    },
    {
      "id": "LD-5342",
      "customerId": "42042"
    },
    {
      "id": "LD-5343",
      "customerId": "42043"
    },
    {
      "id": "LD-5344",
      "customerId": "42044"
    },
    {
      "id": "LD-5345",
      "customerId": "42045"
    },
    {
      "id": "LD-5346",
      "customerId": "42046"
    },
    {
      "id": "LD-5347",
      "customerId": "42047"
    },
    {
      "id": "LD-5348",
      "customerId": "42048"
    },
    {
      "id": "LD-5349",
      "customerId": "42049"
    },
    {
      "id": "LD-5350",
      "customerId": "42050"
    },
    {
      "id": "LD-5351",
      "customerId": "42051"
    },
    {
      "id": "LD-5352",
      "customerId": "42052"
    },
    {
      "id": "LD-5353",
      "customerId": "42053"
    },
    {
      "id": "LD-5354",
      "customerId": "42054"
    },
    {
      "id": "LD-5355",
      "customerId": "42055"
    },
    {
      "id": "LD-5356",
      "customerId": "42056"
    },
    {
      "id": "LD-5357",
      "customerId": "42057"
    },
    {
      "id": "LD-5358",
      "customerId": "42058"
    },
    {
      "id": "LD-5359",
      "customerId": "42059"
    },
    {
      "id": "LD-5360",
      "customerId": "42060"
    }
  ]
}
;
const fieldDefinitions=[
  ['company','公司','公司与客户','文本'],['sfstatus','SF线索状态','公司与客户','选项'],
  ['name','contact-用户姓名','公司与客户','文本'],['phone','手机号码','公司与客户','手机号'],
  ['customerid','Customer ID','公司与客户','文本'],['code','Customer Code','公司与客户','文本'],
  ['customerCategory','客户类别','公司与客户','选项'],['customerType','客户类型','公司与客户','选项'],['channel','客户渠道','公司与客户','选项'],
  ['unionid','UnionID','公司与客户','文本'],
  ['inactive','是否14天未下单','购买与订单','是/否'],['days','最近一次购买距今天数','购买与订单','数值'],
  ['purchaseChannel','最近一次购买渠道','购买与订单','选项'],['online','近90天内线上下单百分比','购买与订单','百分比'],
  ['frequency','近90天 Frequency','购买与订单','数值'],['categories','近90天内Total购买产品一级类目数','购买与订单','数值'],
  ['brands','近90天内Total购买品牌数','购买与订单','数值'],['quantity','近90天内Total购买平均件数','购买与订单','数值'],
  ['amount','近90天内Total购买总金额','购买与订单','金额'],['average','近90天内Total购买平均金额','购买与订单','金额'],
  ['eligible','是否符合会员资格','会员与优惠','是/否'],['joined','入会时间','会员与优惠','日期'],
  ['upgrade','距离升级还需消费金额','会员与优惠','金额'],['maintain','距离保级还需消费金额','会员与优惠','金额'],
  ['points','总积分','会员与优惠','数值'],['expiringPoints','30天内到期积分数','会员与优惠','数值'],
  ['coupons','当前可用优惠券张数','会员与优惠','数值'],['expiringCoupons','30天内到期的优惠券张数','会员与优惠','数值']
].map(([key,label,group,type])=>({key,label,group,type,source:'市场线索'}));
const demoSalesUser={userId:'wecom-sales-001',userName:'销售示例'};
const bindingSalesUsers=[demoSalesUser,{userId:'wecom-sales-002',userName:'张敏'},{userId:'wecom-cs',userName:'CS通用账号'},{userId:'wecom-dc',userName:'DC通用账号'}];
// Sample sales offices are independent of the company's geographic region.
const memberOffices=['上海','杭州','上海','上海','广州','北京','南京','深圳'];
const memberDepartments=['华东销售部','华东销售部','客户服务部','渠道管理部','华南销售部','华北销售部','华东销售部','华南销售部'];
bindingSalesUsers.push(...['李晨','陈嘉','王宁','许然'].map((userName,i)=>({userName,userId:'wecom-sales-00'+(i+3)})));
bindingSalesUsers.forEach((m,i)=>Object.assign(m,{department:memberDepartments[i],salesOffice:memberOffices[i],active:true}));
const companyAccessMessage='该公司不是你负责的，请重新输入';
const companyAliases={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const demoContactRoles=['Admin','采购','Chef'];
const demoCustomerCategories=['Bakery & Pastry store','Restaurant','Catering','Tea/Coffee store','OEM','EC','Hotel','Wholesaler'];
const demoCustomerTypes=['Indirect','Direct'];
const demoCustomerChannels=['DS','WS','KA','QSR','B2B'];
const demoCompanyCodes={'co-xinuo':'DEMO_SINODIS','co-zhiqu':'DEMO_BESCHANNELS'};
// Seed automatic events name their matched lead; CustomerID 41084 has two candidates.
const automaticLoginExamples={'REL-0104':'LD-5204','REL-0106':'LD-5206','REL-0110':'LD-5310','REL-0113':'LD-5313','REL-0108':'LD-5208','REL-0134':'LD-5334','REL-0137':'LD-5337'};
function mobileExampleAccounts(){
  return ['晨光烘焙','晨光烘焙','麦香工坊','悦享餐饮','蓝湾酒店','星河咖啡','青禾食品','丰味餐厅','云朵甜品','湖畔餐饮','南风烘焙','拾光咖啡'].map((name,i)=>{
    const n=String(i+1).padStart(3,'0');
    return {id:'SAMPLE_'+n,code:'SAMPLE_CODE_'+n,company:'示例'+name,amount:String(6800+i*850),status:'Qualified',coupons:String(i%3),days:String(3+i),frequency:String(1+i%5)};
  });
}
function mobileExampleBinding(account){return {id:'MOBILE-SAMPLE-'+account.id,person:'X',account:account.id,reason:'演示已核实的补充账号',time:'2026-12-01T02:00:00.000Z',actor:'企微销售'}}
function mobileExampleLogins(){return mobileExampleAccounts().map((account,i)=>({id:'MOBILE-LOGIN-'+account.id,person:'X',account:account.id,time:`2026-12-01T02:${String(i).padStart(2,'0')}:00.000Z`,source:'EC登录样例'})).filter((_,i)=>i%2===1)}
function prepareMobileLoginExamples(){
  if(state.mobileLoginSampleVersion===1)return false;
  for(const sample of mobileExampleLogins()){
    if(state.accounts.some(a=>a.id===sample.account)&&!state.blocked.some(b=>b.person===sample.person&&b.account===sample.account)&&!state.events.some(e=>e.id===sample.id||e.person===sample.person&&e.account===sample.account))state.events.push(sample);
  }
  state.mobileLoginSampleVersion=1;state.revision++;
  return true;
}
function prepareMobileExamples(){
  if(state.mobileSampleVersion===1)return false;
  for(const sample of mobileExampleAccounts()){
    if(!state.accounts.some(a=>a.id===sample.id))state.accounts.push(sample);
    if(!state.bindings.some(b=>b.person==='X'&&b.account===sample.id)&&!state.blocked.some(b=>b.person==='X'&&b.account===sample.id))state.bindings.push(mobileExampleBinding(sample));
  }
  state.mobileSampleVersion=1;state.revision++;
  return true;
}
function initialState(){return {schema:1,revision:1,mobileSampleVersion:1,mobileLoginSampleVersion:1,reporting:reportModel.demoData(),accounts:[{id:'A',code:'CODE_A',company:'示例烘焙公司 A',amount:'8,890',status:'Assigned',coupons:'1',days:'45',frequency:'2'},{id:'B',code:'CODE_B',company:'示例餐饮公司 B',amount:'12,600',status:'Qualified',coupons:'2',days:'12',frequency:'4'},...mobileExampleAccounts()],people:['X','Y','Z'].map(id=>({id,name:id+' 好友',unionid:'ui-'+id,externalId:'wm-'+id,reachable:true,sender:'销售示例'})),events:[...([['X','A'],['Y','A'],['Z','A'],['Z','B']].map(([person,account],i)=>({id:'LOG-'+String(i+1).padStart(4,'0'),person,account,time:`2026-11-20T01:${String(i*10).padStart(2,'0')}:00.000Z`,source:'小程序'}))),...mobileExampleLogins()],bindings:mobileExampleAccounts().map(mobileExampleBinding),blocked:[],config:{phase:'long',objectName:'EC账号登录记录',customerIdIdentity:false,cards:{market:true,manual:true,history:true,sf:true},fields:fieldDefinitions.map(f=>f.key)},tasks:[],audit:[]}}

function ecPair(customerId,unionid){
  return JSON.stringify([String(customerId).trim(),String(unionid).trim()]);
}
function ecMapping(source,user){
  const {id,leadId,unionid,customerName,modifiedAt,bindingUpdatedAt,boundAt}=source;
  return {id,customerId:user.customerId,unionid:unionid.trim(),leadId,customerName,
    loginAt:boundAt||bindingUpdatedAt||modifiedAt||(automaticLoginExamples[id]?'2026-11-11T10:20:00+08:00':null)};
}
function prepareBindingSources(){
  const migrate=!state.bindingSourceVersion;
  if(migrate){
    const users=new Map(state.directory.users.map(u=>[u.id,u]));
    state.ecLoginMappings={};
    state.manualBindings=[];
    state.directory.openAccounts=[];
    for(const r of state.directory.records){
      const u=users.get(r.id);
      const customerId=u?.customerId;
      if(r.bindingStatus==='automatic'&&customerId&&r.unionid){
        const key=ecPair(customerId,r.unionid);
        state.ecLoginMappings[key]??=ecMapping(r,u);
      }else if(r.bindingStatus==='manual'||r.unboundAt||r.lastCustomer){
        // Older saved examples may identify the customer by verified UnionID only.
        const contact=state.people.find(c=>reportModel.sameCustomer(c,r))||state.reporting.contacts.find(c=>reportModel.sameCustomer(c,r));
        state.manualBindings.push({...r,customerId,corpId:r.corpId||contact?.corpId||'demo-corp',
          externalUserId:r.externalUserId||contact?.externalId||null});
      }else state.directory.openAccounts.push({...r,customerId});
    }
    state.bindings=[]; // legacy seed collection is retired after import
    state.bindingSourceVersion=1;
    state.revision++;
  }
  refreshBindingView();
  return migrate;
}
function refreshBindingView(){
  // This view is omitted from both JSON and IndexedDB. Rebuild it only from the two sources.
  const rows=new Map(state.directory.openAccounts.map(r=>[r.id,{...r}]));
  for(const r of state.manualBindings)rows.set(r.id,{...r,source:'manual'});
  for(const m of Object.values(state.ecLoginMappings)){
    const existing=rows.get(m.id);
    if(existing?.bindingStatus==='manual'){
      existing.alsoMapped=true;
      continue;
    }
    rows.set(m.id,{id:m.id,leadId:m.leadId,customerId:m.customerId,unionid:m.unionid,
      customerName:m.customerName,bindingStatus:'automatic',source:'ec',boundAt:m.loginAt,
      bindingUpdatedAt:m.loginAt,bindingVersion:1,version:1,salesUserId:null,salesUserName:null});
  }
  // Provide stable example IDs only for the bundled company contacts. Never infer
  // a customer's identity from the account contact's name, phone or Customer ID.
  const samples=new Map(legacyExamples.contacts.map(c=>[c.id,c]));
  const ids=new Map();
  for(const c of [...state.people,...state.reporting.contacts]){
    if(!c.unionid)continue;
    const sample=samples.get(c.id);
    if(!c.externalId&&sample?.unionId===c.unionid&&c.corpId==='demo-corp')
      c.externalId=ids.get(c.unionid)?.id||'wm-'+sample.id;
    if(!c.externalId||!c.corpId)continue;
    const prior=ids.get(c.unionid);
    if(!prior)ids.set(c.unionid,{id:c.externalId,corp:c.corpId});
    else if(prior.id!==c.externalId||prior.corp!==c.corpId)prior.ambiguous=true;
  }
  const records=state.directory.users.map(u=>rows.get(u.id)).filter(Boolean);
  for(const row of records){
    const target=row.lastCustomer||row,ref=ids.get(target.unionid);
    if(!ref||ref.ambiguous||target.externalId||target.externalUserId||target.corpId&&target.corpId!==ref.corp)continue;
    if(row.lastCustomer)row.lastCustomer={...target,corpId:ref.corp,externalId:ref.id};
    else Object.assign(row,{corpId:ref.corp,externalUserId:ref.id});
  }
  Object.defineProperty(state.directory,'records',{value:records,enumerable:false,configurable:true});
}
function accountRow(user,customer){
  const rows=state.directory.records;
  const released=rows.find(r=>r.customerId===user.customerId&&r.bindingStatus==='pending'&&
    r.lastCustomer&&reportModel.sameCustomer(r.lastCustomer,customer));
  if(released)return released;
  const row=rows.find(r=>r.id===user.id);
  if(!row)fail('账号记录不存在',404);
  if(!reportModel.isBound(row)&&!row.lastCustomer)return row;
  const id='REL-BIND-'+crypto.randomUUID();
  state.directory.users.push({...user,id,sourceUserId:user.sourceUserId||user.id});
  return {id,customerId:user.customerId,leadId:row.leadId,version:1,bindingVersion:1};
}
function createManualBinding(user,customer,sales,actor,remark=''){
  if(!user?.customerId)fail('请先创建EC账号，再进行关联');
  if(typeof remark!=='string'||remark.length>200)fail('绑定备注最多填写200个字符');
  if(!reportModel.bindingIdentity(customer))fail('缺少 UnionID 和有效的外部联系人 ID，请先同步企微客户资料。');
  if(customer.reachable===false||!sales?.userId)fail('客户与销售的关系不可用，请核对后重试。',409);
  const identity={customerId:user.customerId,corpId:customer.corpId,externalUserId:customer.externalId||null};
  if(bindingForCustomer(customer,user.customerId))fail(reportModel.duplicateMessage,409);
  const row=accountRow(user,customer),now=new Date().toISOString();
  const record={...identity,id:row.id,leadId:row.leadId||user.leadId||null,version:row.version||1,
    bindingVersion:row.bindingVersion+1,customerName:customer.name,unionid:customer.unionid||'',
    bindingStatus:'manual',bindingActorRole:actor,salesUserId:sales.userId,salesUserName:sales.userName,
    bindingRemark:remark.trim(),boundAt:now,bindingUpdatedAt:now,unboundAt:row.unboundAt||null,
    history:row.history||[]};
  const old=state.manualBindings.findIndex(r=>r.id===row.id);
  if(old<0)state.manualBindings.push(record);else state.manualBindings[old]=record;
  refreshBindingView();
  return record;
}
function releaseManualBinding(row,actor){
  const r=state.manualBindings.find(item=>item.id===row.id&&item.bindingStatus==='manual');
  if(!r)fail('只能解除有效的人工关联',409);
  const now=new Date().toISOString();
  r.lastCustomer=previousCustomer(r);
  r.lastBinding={salesUserId:r.salesUserId,salesUserName:r.salesUserName,remark:r.bindingRemark,boundAt:r.boundAt||r.bindingUpdatedAt||r.modifiedAt};
  (r.history??=[]).push({...r.lastBinding,customer:r.lastCustomer,unboundBy:actor,unboundAt:now});
  Object.assign(r,{unionid:'',externalUserId:null,corpId:null,bindingStatus:'pending',bindingRemark:'',
    salesUserId:null,salesUserName:null,unboundAt:now,bindingUpdatedAt:now,bindingVersion:r.bindingVersion+1});
  refreshBindingView();
}
function receiveEcLogin(b){
  const customer=person(b.person),user=state.directory.users.find(u=>u.customerId===b.account);
  if(!user)fail('未找到 EC 账号',404);
  if(!customer.unionid?.trim())fail('EC 登录映射需要有效的 UnionID。');
  const eventId=b.eventId?text(b.eventId,80):crypto.randomUUID();
  const prior=state.events.find(e=>e.id===eventId);
  if(prior){
    if(prior.person!==b.person||prior.account!==b.account)fail('事件ID已被其他登录记录使用',409);
    return;
  }
  const time=new Date().toISOString(),key=ecPair(b.account,customer.unionid);
  if(!state.ecLoginMappings[key]){
    const lead=automaticLoginLead({id:user.id,leadId:state.directory.records.find(r=>r.id===user.id)?.leadId});
    if(!lead)fail('没有唯一匹配的市场线索，请先核对 Customer ID',409);
    const slot=bindingForCustomer(customer,b.account)||accountRow(user,customer);
    state.ecLoginMappings[key]={id:slot.id,customerId:user.customerId,unionid:customer.unionid,
      customerName:customer.name,leadId:lead.id,loginAt:time};
    refreshBindingView();
  }
  state.events.push({id:eventId,person:b.person,account:b.account,time,source:'模拟小程序登录'});
  commit('模拟登录',customer.name+' 登录 '+b.account,'仅按 Customer ID 与 UnionID 更新登录映射','EC登录');
}

function prepareDirectory(legacySaved=null){
  let changed=false;
  if(!state.directory){
  const users=[],records=[];
  for(const lead of state.reporting.leads){
    const contact=state.reporting.contacts.find(p=>p.unionid&&p.unionid===lead.unionid);
    const company=state.reporting.companies.find(c=>c.customerIds.includes(lead.customerId));
    if(!contact||!company)continue;
    const id='REL-'+lead.id;
    users.push({id,contactId:'ct-'+contact.id,name:contact.name,phone:contact.phone,oneId:'one-'+contact.id,unionid:contact.unionid,companyId:company.id,customerId:lead.customerId});
    records.push({id,customerId:lead.customerId,leadId:lead.id,modifiedAt:state.reporting.syncedAt,version:1});
  }
  state.directory={users,records};
  changed=true;
  }
  for(const user of state.directory.users)if(!user.companyId){user.companyId=state.reporting.companies.find(c=>c.customerIds.includes(user.customerId))?.id;changed=true;}
  for(const company of state.reporting.companies)if(demoCompanyCodes[company.id]&&!String(company.code||'').trim()){company.code=demoCompanyCodes[company.id];changed=true;}
  for(const c of state.reporting.companies)if(demoCompanyCodes[c.id]&&!c.customerStatus){c.customerStatus='Active';changed=true;}
  if(state.directory.legacyVersion===1){if(changed)state.revision++;return changed;}
  // Preserve saved task ledgers and user edits; append the original samples only once.
  for(const company of legacyExamples.companies)if(!state.reporting.companies.some(c=>c.id===company.id)){
    state.reporting.companies.push({customerStatus:'Active',...company,code:demoCompanyCodes[company.id],customerIds:[...new Set(legacyExamples.contacts.filter(p=>p.companyId===company.id&&p.customerId).map(p=>p.customerId))]});
  }
  for(const lead of legacyExamples.leads)if(!state.reporting.leads.some(l=>l.id===lead.id))state.reporting.leads.push({...lead});
  for(const contact of legacyExamples.contacts){
    if(!state.reporting.contacts.some(p=>p.id===contact.id))state.reporting.contacts.push({id:contact.id,name:contact.name,phone:contact.phone,unionid:contact.unionId,companyId:contact.companyId,corpId:'demo-corp'});
    if(!state.directory.users.some(u=>u.id===contact.relationId))state.directory.users.push({id:contact.relationId,contactId:contact.id,name:contact.name,phone:contact.phone,oneId:contact.oneId,unionid:contact.unionId,companyId:contact.companyId,customerId:contact.customerId,simulateWriteFailure:!!contact.simulateWriteFailure});
    if(state.directory.records.some(r=>r.id===contact.relationId))continue;
    let relation={customerId:contact.initialLeadId?contact.customerId:null,leadId:contact.initialLeadId||null,modifiedAt:contact.initialLeadId?'2026-11-11T10:20:00+08:00':null};
    const saved=legacySaved?.relations?.[contact.relationId];
    const validLink=saved&&(saved.leadId===null?saved.customerId===null:saved.customerId===contact.customerId&&legacyExamples.leads.some(l=>l.id===saved.leadId&&l.customerId===contact.customerId));
    if(validLink&&(saved.modifiedAt===null||typeof saved.modifiedAt==='string'&&Number.isFinite(Date.parse(saved.modifiedAt))))relation={customerId:saved.customerId,leadId:saved.leadId,modifiedAt:saved.modifiedAt};
    state.directory.records.push({id:contact.relationId,...relation,version:1});
  }
  state.directory.simulatedFailures=state.directory.simulatedFailures||{};
  for(const contact of legacyExamples.contacts)if(contact.simulateWriteFailure&&legacySaved?.simulatedFailures?.[contact.id]===true)state.directory.simulatedFailures[contact.id]=true;
  for(const lead of state.reporting.leads)if(state.directory.records.some(r=>r.leadId===lead.id)||legacyExamples.leads.some(l=>l.id===lead.id))syncLeadPeople(lead.id);
  state.directory.legacyVersion=1;
  state.revision++;
  return true;
}
function syncLeadPeople(leadId){
  const lead=state.reporting.leads.find(l=>l.id===leadId);if(!lead)return;
  lead.unionids=[...new Set(state.directory.records.filter(r=>r.leadId===leadId).map(r=>state.directory.users.find(u=>u.id===r.id)?.unionid).filter(Boolean))];
  lead.unionid=lead.unionids[0]||'';
  lead.unlinked=!lead.unionids.length;
}
function prepareLoginBindings(){
  if(state.bindingSourceVersion)return false;
  let changed=false;
  for(const record of state.directory.records){
    const user=state.directory.users.find(u=>u.id===record.id);
    if(record.bindingStatus===undefined){
      const automatic=record.leadId&&state.events.some(e=>e.account===user?.customerId&&state.people.find(p=>p.id===e.person)?.unionid===user?.unionid);
      record.bindingStatus=record.leadId?(automatic?'automatic':'manual'):'pending';
      record.salesUserId=record.bindingStatus==='manual'?demoSalesUser.userId:null;
      record.salesUserName=record.bindingStatus==='manual'?demoSalesUser.userName:null;
      record.bindingVersion=1;record.bindingUpdatedAt=record.modifiedAt||null;changed=true;
    }
    // Migrate the association identifier once; retain source person identities and prior unbinds.
    if(record.unionid===undefined){record.unionid=record.bindingStatus==='pending'?'':user?.unionid||'';changed=true;}
    const normalized=String(record.unionid||'').trim();
    if(normalized!==record.unionid){record.unionid=normalized;changed=true;}
    const status=(normalized||reportModel.isBound(record))?(record.bindingStatus==='manual'?'manual':'automatic'):'pending';
    if(record.bindingStatus!==status){record.bindingStatus=status;record.bindingVersion++;changed=true;}
    if(status!=='manual'&&(record.salesUserId!==null||record.salesUserName!==null)){
      record.salesUserId=null;
      record.salesUserName=null;
      changed=true;
    }
  }
  if(changed)state.revision++;
  return changed;
}
function prepareProfileExamples(){
  let changed=false;
  for(const customer of state.people){
    if(customer.tags===undefined){customer.tags=[];changed=true;}
    if(customer.email===undefined){customer.email='';changed=true;}
    if(customer.id==='X'&&customer.profileReferenceVersion!==1){
      customer.name='学沫卡罗';customer.phone='15000816103';customer.email='';
      customer.tags=['产品加购偏好_Valrhona-测试',...[264,263,262,261,260,259,258,257,256,255,254].map(n=>'【{'+n+'}-邀请参与{'+(n>=263?'意式冰淇淋套餐':'FSP Getalo促销')+'-上2}】')];
      customer.profileReferenceVersion=1;changed=true;
    }
  }
  if(changed)state.revision++;
  return changed;
}
function prepareAssociationExamples(){
  if(state.associationSampleVersion===1)return false;
  // Only replace untouched seed bindings, preserving customer edits and explicit unbinds.
  const automaticAccounts=mobileExampleAccounts().filter((_,i)=>i%2===1);
  state.bindings=state.bindings.filter(binding=>!automaticAccounts.some(account=>{
    const seed=mobileExampleBinding(account);return Object.keys(seed).every(key=>binding[key]===seed[key]);
  }));
  for(const id of Object.keys(automaticLoginExamples)){
    const record=state.directory.records.find(r=>r.id===id),user=state.directory.users.find(u=>u.id===id);
    if(!record||!user?.unionid||record.version!==1||record.bindingVersion!==1||record.bindingUpdatedAt!==(record.modifiedAt||null)||record.unionid&&record.unionid!==user.unionid)continue;
    if(!automaticLoginLead(record))continue;
    record.unionid=user.unionid;record.bindingStatus='automatic';record.salesUserId=null;record.salesUserName=null;record.bindingVersion++;
  }
  state.associationSampleVersion=1;state.revision++;
  return true;
}
function automaticLoginLead(record){
  const user=state.directory.users.find(u=>u.id===record.id);
  if(!user?.customerId)return null;
  const matches=state.reporting.leads.filter(lead=>lead.customerId===user.customerId&&String(lead.id||'').trim());
  const matchedId=String(record.leadId||'').trim()||automaticLoginExamples[record.id];
  return matchedId?matches.find(lead=>lead.id===matchedId):matches.length===1?matches[0]:null;
}
function prepareAutomaticLeadIds(){
  if(state.bindingSourceVersion)return false;
  let changed=false;
  for(const record of state.directory.records){
    if(record.bindingStatus!=='automatic'||String(record.leadId||'').trim())continue;
    const lead=automaticLoginLead(record);
    if(!lead)continue;
    record.leadId=lead.id;record.customerId=lead.customerId;
    record.version++;record.bindingVersion++;changed=true;
  }
  if(changed)state.revision++;
  return changed;
}
function previousCustomer(record){
  if(record.lastCustomer)return record.lastCustomer;
  const known=state.people.find(c=>reportModel.sameCustomer(c,record));
  const contact=record.unionid&&state.reporting.contacts.find(c=>c.unionid===record.unionid);
  return {unionid:record.unionid||'',externalId:record.externalUserId||known?.externalId||contact?.externalId||'',corpId:record.corpId||'demo-corp',name:known?.name||contact?.name||record.customerName||''};
}
// The demo contact list models a separate follow relationship per customer and adder.
// Its sample sources and dates are independent of historical message recipients.
function wecomCustomerLinks(){
  const customers=new Map();
  for(const contact of [...state.people,...state.reporting.contacts]){
    if(!reportModel.bindingIdentity(contact))continue;
    const key=reportModel.bindingIdentity(contact);
    if(key&&!customers.has(key))customers.set(key,contact);
  }
  const historicAdders=new Map();
  for(const r of state.directory.records){
    const key=reportModel.bindingIdentity(r.lastCustomer||r);
    const salesId=r.salesUserId||r.lastBinding?.salesUserId;
    if(!key||!salesId)continue;
    if(!historicAdders.has(key))historicAdders.set(key,new Set());
    historicAdders.get(key).add(salesId);
  }
  const rows=[];
  const sources=['扫描二维码','微信联系人','群聊','扫描企微活码'];
  const sampleGender={Y:'男',Z:'女',W:'女',Q:'男',R:'未知'};
  for(const [key,c] of customers){
    // Fill only known demo fixtures. A missing customer attribute remains unknown.
    const sampleNumber=/^USER-[A-Z](\d+)$/.exec(c.id)?.[1];
    const gender=c.gender||sampleGender[c.id]||(sampleNumber?['未知','男','女'][Number(sampleNumber)%3]:'未知');
    const primary=bindingSalesUsers.find(m=>c.sender&&m.userName===c.sender)||demoSalesUser;
    const adders=new Set([primary.userId]);
    if(c.unionid==='ui-X'||c.contactType==='wecom')adders.add('wecom-sales-002');
    if(c.unionid==='union_demo_c101')adders.add('wecom-cs');
    for(const salesId of historicAdders.get(key)||[])adders.add(salesId);
    for(const salesUserId of adders){
      const sales=bindingSalesUsers.find(m=>m.userId===salesUserId);
      if(!sales)continue;
      const index=rows.length;
      const lost=c.reachable===false||c.id==='Q';
      rows.push({key:JSON.stringify([key,salesUserId]),name:c.name,personId:c.id,gender,contactType:c.contactType||'wechat',
        unionid:c.unionid||'',externalId:c.externalId||'',corpId:c.corpId||'demo-corp',
        salesUserId,salesUserName:sales.userName,active:sales.active&&!lost,lost,
        channel:'默认渠道',source:sources[index%sources.length],
        addedAt:new Date(Date.UTC(2026,11,15,7,25)-index*1476000).toISOString()});
    }
  }
  return rows;
}
// Prefer the previous customer in the list. The administrator still selects a contact row.
function suggestedCustomer(record,user){
  if(!user?.customerId||reportModel.isBound(record))return null;
  if(record.lastCustomer)return reportModel.bindingIdentity(record.lastCustomer)?record.lastCustomer:null;
  if(record.unboundAt||user.sourceUserId)return null;
  const contact=state.reporting.contacts.find(c=>user.contactId&&(c.id===user.contactId||'ct-'+c.id===user.contactId)&&reportModel.sameCustomer(c,user));
  if(!contact)return null;
  return {name:contact.name,unionid:contact.unionid||'',corpId:contact.corpId,externalId:contact.externalId||''};
}
function prepareIdentityExamples(){
  if(state.identityExamplesVersion===3)return false;
  // Reuse prior demo identities to preserve saved manual links and explicit unbinds.
  for(const [id,name] of [['E','周宁'],['F','赵欣']]){
    if(!state.people.some(c=>c.id===id))state.people.push({
      id,name,corpId:'demo-corp',externalId:'wo-demo-'+id,contactType:'wecom',
      unionid:'',reachable:true,tags:[],email:'',sender:demoSalesUser.userName
    });
  }
  const contact=legacyExamples.contacts.find(c=>c.relationId==='REL-0104');
  if(contact&&!state.people.some(c=>c.id==='C104'))state.people.push({
    id:'C104',name:contact.name,phone:contact.phone,unionid:contact.unionId,externalId:'wm-c104',
    corpId:'demo-corp',reachable:true,tags:[],email:'',sender:demoSalesUser.userName
  });
  for(const c of state.people)c.corpId=c.corpId||'demo-corp';
  for(const r of state.directory.records){
    if(r.externalUserId&&!r.corpId)r.corpId='demo-corp';
    if(!r.lastCustomer&&r.bindingStatus==='pending'&&r.bindingVersion>1&&r.bindingUpdatedAt){
      const known=r.lastExternalUserId&&state.people.find(c=>c.externalId===r.lastExternalUserId);
      const u=state.directory.users.find(u=>u.id===r.id);
      const original=!r.lastExternalUserId&&u?.unionid&&r.modifiedAt&&r.bindingUpdatedAt!==r.modifiedAt;
      if(known||original){
        r.lastCustomer=known?{name:known.name,externalId:known.externalId,unionid:known.unionid,corpId:known.corpId}:{name:u.name,unionid:u.unionid,corpId:'demo-corp'};
        r.unboundAt=r.bindingUpdatedAt;
      }
    }
  }
  if(!state.salesCompanyCustomers.some(s=>s.salesUserId==='wecom-sales-002'&&s.companyId==='co-xinuo'))state.salesCompanyCustomers.push({source:'SF演示数据',sfSalesId:'SF-SALES-002',salesUserId:'wecom-sales-002',companyId:'co-xinuo',customerCode:'DEMO_SINODIS',active:true});
  state.identityExamplesVersion=3;state.revision++;return true;
}
function populateLegacyExample(record,status,unionid,sales=demoSalesUser,externalUserId='',corpId='demo-corp'){
  const user=state.directory.users.find(u=>u.id===record.id);
  const associationId=status==='pending'?'':String(unionid??record.unionid??user?.unionid??'').trim();
  if(status!=='pending'&&!reportModel.bindingIdentity({unionid:associationId,externalId:externalUserId,corpId}))fail('客户身份信息不完整，请先同步企微客户资料。');
  if(status==='automatic'&&!associationId)fail('无法根据本次登录匹配微信客户，请核对客户资料。');
  if(status==='pending'&&reportModel.isBound(record)){
    record.lastCustomer=previousCustomer(record);
    record.lastBinding={salesUserId:record.salesUserId,salesUserName:record.salesUserName,remark:record.bindingRemark,boundAt:record.boundAt||record.bindingUpdatedAt||record.modifiedAt};
  }
  if(status==='automatic'){
    const lead=automaticLoginLead(record);
    if(!lead)return false;
    if(record.leadId!==lead.id||record.customerId!==lead.customerId){record.leadId=lead.id;record.customerId=lead.customerId;record.version++;}
  }
  record.unionid=associationId;
  record.bindingStatus=status;
  record.bindingRemark='';
  record.salesUserId=status==='manual'?sales.userId:null;
  record.salesUserName=status==='manual'?sales.userName:null;
  if(record.externalUserId)record.lastExternalUserId=record.externalUserId;
  record.externalUserId=status==='pending'?null:(externalUserId||(associationId&&state.people.find(p=>p.unionid===associationId)?.externalId)||null);
  record.corpId=status==='pending'?null:corpId;
  if(status!=='pending')delete record.lastCustomer;
  record.bindingVersion++;record.bindingUpdatedAt=new Date().toISOString();
  if(status==='pending'){record.unboundAt=record.bindingUpdatedAt;record.boundAt=record.lastBinding?.boundAt||null;}
  else record.boundAt=record.bindingUpdatedAt;
}

function prepareSalesCompanyCustomers(){
  if(state.salesCompanyCustomers!==undefined)return false;
  // Demo SF records are separate from task owner labels and existing EC login records.
  const scopes={X:['co-xinuo','co-zhiqu','COMPANY_A','COMPANY_D','COMPANY_G','COMPANY_J'],Y:['co-xinuo','COMPANY_A'],Z:['co-zhiqu','COMPANY_A']};
  state.salesCompanyCustomers=Object.entries(scopes).flatMap(([id,companies])=>companies.map(companyId=>({
    source:'SF演示数据',sfSalesId:'SF-SALES-001',salesUserId:demoSalesUser.userId,
    companyId,customerCode:state.reporting.companies.find(c=>c.id===companyId)?.code,
    externalUserId:state.people.find(p=>p.id===id)?.externalId,active:true
  })));
  state.salesCompanyCustomers.push({source:'SF演示数据',sfSalesId:'SF-SALES-002',salesUserId:'wecom-sales-002',companyId:'COMPANY_B',customerCode:'CODE_B',externalUserId:'wm-X',active:true});
  state.revision++;
  return true;
}
function sessionSales(id){
  if(!id||id===demoSalesUser.userId)return demoSalesUser;
  if(id==='wecom-sales-002')return bindingSalesUsers[1];
  fail('销售身份无效',403);
}
function canQueryCompany(company,personId,sales=demoSalesUser){
  return Boolean(company?.code&&Array.isArray(state.salesCompanyCustomers)&&state.salesCompanyCustomers.some(r=>
    r.active===true&&r.salesUserId===sales.userId&&r.companyId===company.id&&r.customerCode===company.code));
}
function bindingForCustomer(customer,customerId){
  if(state.bindingSourceVersion)return reportModel.matchingBinding(state.directory.records,customerId,customer);
  // Pre-migration fixtures can have a Customer ID only on the EC account.
  return state.directory.records.find(r=>reportModel.isBound(r)&&reportModel.sameCustomer(r,customer)&&
    state.directory.users.find(u=>u.id===r.id)?.customerId===customerId);
}
function companyAccountUsers(companyId){
  const seen=new Set();return state.directory.users.filter(u=>u.companyId===companyId&&u.customerId&&!seen.has(u.customerId)&&seen.add(u.customerId));
}
function companyDirectory(b){
  if(b.actor!=='企微销售')fail('请在企微侧边栏查询公司',403);
  const customer=person(b.person),sales=sessionSales(b.sessionSalesId);
  if(b.action==='company-people'){
    const company=state.reporting.companies.find(c=>c.id===b.companyId);
    if(!canQueryCompany(company,b.person,sales))fail(companyAccessMessage,403);
    const viewUsers=new Map(view(true).directory.users.map(u=>[u.id,u]));
    // Keep one row per valid relationship. Account totals still count distinct EC accounts.
    const relations=new Map();
    for(const r of state.directory.records){
      const u=viewUsers.get(r.id);
      if(u?.companyId!==company.id||!reportModel.isBound(r))continue;
      if(!relations.has(u.customerId))relations.set(u.customerId,[]);
      relations.get(u.customerId).push({
        id:r.id,status:r.bindingStatus,name:previousCustomer(r).name||u.name,
        unionid:r.unionid||'',externalId:r.externalUserId||'',
        current:false
      });
    }
    const users=companyAccountUsers(company.id).map(user=>{
      const bindings=relations.get(user.customerId)||[];
      const match=bindingForCustomer(customer,user.customerId);
      const currentBinding=bindings.find(r=>r.id===match?.id)||null;
      if(currentBinding)currentBinding.current=true;
      return {...viewUsers.get(user.id),bindings,currentBinding};
    });
    return {company,users,revision:state.revision};
  }
  const keyword=text(b.keyword,120).normalize('NFKC').toLowerCase();
  const matches=state.reporting.companies.filter(c=>reportModel.hasCompanyCode(c)&&[c.name,c.code,companyAliases[c.id]||''].some(v=>String(v).normalize('NFKC').toLowerCase().includes(keyword)));
  const companies=matches.filter(c=>canQueryCompany(c,b.person,sales));
  if(matches.length&&!companies.length)fail(companyAccessMessage,403);
  return {companies:companies.map(c=>({...c,personCount:companyAccountUsers(c.id).length})),revision:state.revision};
}
function importLegacyExample(user,customer,status,sales=demoSalesUser,actor='企微销售',remark=''){
  if(typeof remark!=='string'||remark.length>200)fail('绑定备注最多填写200个字符');
  if(!reportModel.bindingIdentity(customer))fail('客户身份信息不完整，请先同步企微客户资料。');
  if(!user?.customerId)fail('请先创建EC账号，再进行关联');
  if(bindingForCustomer(customer,user.customerId))fail(reportModel.duplicateMessage,409);
  let record=state.directory.records.find(r=>r.id===user.id);
  if(!record)fail('账号记录不存在',404);
  // Reuse the original row only for the same customer. Keep every other customer's history.
  const previous=state.directory.records.find(r=>r.bindingStatus==='pending'&&r.lastCustomer&&reportModel.sameCustomer(r.lastCustomer,customer)&&state.directory.users.find(u=>u.id===r.id)?.customerId===user.customerId);
  if(previous)record=previous;
  if(reportModel.isBound(record)||record.lastCustomer&&!reportModel.sameCustomer(record.lastCustomer,customer)){
    const id='REL-BIND-'+crypto.randomUUID();
    state.directory.users.push({...user,id,sourceUserId:user.sourceUserId||user.id});
    record={id,customerId:user.customerId,leadId:record.leadId||null,unionid:'',externalUserId:null,bindingStatus:'pending',bindingVersion:1,version:1};
    state.directory.records.push(record);
  }
  const lead=automaticLoginLead(record);
  if(status==='automatic'&&!lead)fail('账号尚未匹配到市场线索',409);
  populateLegacyExample(record,status,customer.unionid||'',sales,customer.externalId||'',customer.corpId||'demo-corp');
  record.customerName=customer.name;record.customerId=user.customerId;
  record.bindingActorRole=actor;record.bindingRemark=status==='manual'?remark.trim():'';return record;
}
function prepareMeetingRevision(){
  if(state.meetingRevision===1)return false;
  state.config.bindingModuleName=state.config.bindingModuleName||'绑定账号';
  state.accountDataSync={scrm:{source:'SCRM',updatedAt:'2026-12-14 16:00',cadence:'一分钟内'},sf:{source:'Salesforce',updatedAt:'2026-12-14 15:45',cadence:'按既定周期，部分维度15分钟'},bigdata:{source:'大数据平台',updatedAt:'2026-12-13',cadence:'T+1'}};
  for(const [i,c] of state.reporting.companies.entries())if(!c.region)c.region=['华东','华南','华北'][i%3];
  const noEc={id:'COMPANY_NO_EC',code:'DEMO_NO_EC',name:'暂无EC账号的公司（示例）',customerIds:[],region:'华东',customerStatus:'Active',companyStatus:'正常',owner:'销售示例',channel:'餐饮'};
  if(!state.reporting.companies.some(c=>c.id===noEc.id))state.reporting.companies.push(noEc);
  if(!state.salesCompanyCustomers.some(r=>r.companyId===noEc.id))state.salesCompanyCustomers.push({source:'SF演示数据',sfSalesId:'SF-SALES-001',salesUserId:demoSalesUser.userId,companyId:noEc.id,customerCode:noEc.code,active:true});
  // One-time staging for older demo versions. prepareBindingSources splits these before the first read.
  const pairs=new Map([...state.events,...state.bindings].map(e=>[e.person+':'+e.account,e]));
  for(const e of pairs.values()){
    const customer=state.people.find(p=>p.id===e.person),account=state.accounts.find(a=>a.id===e.account);
    if(!customer||!account||state.blocked.some(b=>b.person===e.person&&b.account===e.account)||bindingForCustomer(customer,account.id))continue;
    if(state.directory.records.some(r=>!r.unionid&&r.bindingVersion>1&&state.directory.users.find(u=>u.id===r.id)?.customerId===account.id&&(r.lastExternalUserId===customer.externalId||state.directory.users.find(u=>u.id===r.id)?.unionid===customer.unionid)))continue;
    let user=state.directory.users.find(u=>u.customerId===account.id);
    if(!user){
      let company=state.reporting.companies.find(c=>c.code===account.code);
      if(!company){company={id:'CO-'+account.id,code:account.code,name:account.company,customerIds:[account.id],region:'华东',customerStatus:'Active',companyStatus:'正常',owner:'销售示例',channel:'烘焙'};state.reporting.companies.push(company);}
      const leadId='LEAD-EC-'+account.id;
      if(!state.reporting.leads.some(l=>l.id===leadId))state.reporting.leads.push({id:leadId,customerId:account.id,unionid:customer.unionid,profileFields:account.leadFields});
      user={id:'REL-EC-'+account.id,name:customer.name,phone:customer.id==='X'?'15000816103':'138****1002',companyId:company.id,customerId:account.id,unionid:customer.unionid,oneId:'one-'+account.id};
      state.directory.users.push(user);state.directory.records.push({id:user.id,customerId:account.id,leadId,version:1,bindingVersion:1,bindingStatus:'pending',unionid:''});
    }
    const manual=state.bindings.some(b=>b.person===e.person&&b.account===account.id);
    importLegacyExample(user,customer,manual?'manual':'automatic',demoSalesUser,manual?'企微销售':'EC登录');
  }
  state.meetingRevision=1;state.revision++;return true;
}

function prepareAccountFields(){
  let changed=false;
  if(state.fieldConfigVersion!==1){
    const valid=new Set(fieldDefinitions.map(f=>f.key));
    state.config.fields=[...new Set([...(state.config.fields||[]).filter(key=>valid.has(key)),'name','phone','customerCategory','customerType','unionid'])];
    state.fieldConfigVersion=1;changed=true;
  }
  // These fixtures represent values already stored on market leads, not editable display settings.
  for(const a of state.accounts)if(!a.leadFields){
    a.leadFields={company:a.company,sfstatus:a.status,customerid:a.id,code:a.code,
      customerCategory:'Bakery & Pastry store',customerType:'Direct',channel:'DS',
      inactive:a.id==='A'?'是':'否',days:a.days+'天',purchaseChannel:'线上',online:'34.00%',frequency:a.frequency,
      categories:'4',brands:'4',quantity:'2',amount:'¥'+a.amount,average:a.id==='A'?'¥3,029':'¥3,150',
      eligible:'是',joined:'2026-09-05',upgrade:'¥100,000',maintain:'¥20,000',points:'0',expiringPoints:'0',
      coupons:a.coupons+'张',expiringCoupons:'1张'};
    changed=true;
  }
  if(changed)state.revision++;
  return changed;
}
function accountLeadProfiles(users){
  const profiles=[];
  for(const person of state.people)for(const account of state.accounts){
    const lead=person.unionid&&state.reporting.leads.find(l=>l.customerId===account.id&&(l.unionid===person.unionid||l.unionids?.includes(person.unionid)));
    const contact=state.reporting.contacts.find(c=>reportModel.sameCustomer(c,person));
    profiles.push({accountKey:account.id,person:person.id,source:'市场线索',fields:{...account.leadFields,
      name:person.id==='X'?'学沫卡罗':contact?.name||person.name,phone:person.id==='X'?'15000816103':contact?.phone,unionid:person.unionid,...lead?.profileFields}});
  }
  for(const user of users){
    const record=state.directory.records.find(r=>r.id===user.id),company=state.reporting.companies.find(c=>c.id===user.companyId);
    const lead=state.reporting.leads.find(l=>l.id===record?.leadId);
    profiles.push({accountKey:'directory:'+user.id,source:'市场线索',fields:{company:company?.name,sfstatus:lead?.status,
      name:user.name,phone:user.phone,customerid:user.customerId,code:company?.code,unionid:lead?.unionid||user.unionid,
      customerCategory:user.customerCategory,customerType:user.customerType,channel:user.customerChannel,...lead?.profileFields}});
  }
  return profiles;
}

function fail(message,status=400){const e=Error(message);e.status=status;throw e}
function text(v,max=300){if(typeof v!=='string'||!v.trim()||v.length>max)fail('请填写有效内容');return v.trim()}
function person(id){return state.people.find(p=>p.id===id)||fail('好友不存在')}
function account(id){
  const sample=state.accounts.find(a=>a.id===id);
  if(sample)return sample;
  const user=state.directory.users.find(u=>u.customerId===id);
  const company=user&&state.reporting.companies.find(c=>c.id===user.companyId);
  if(!company)fail('账号不存在');
  return {id,company:company.name,code:company.code};
}
function pair(b){person(b.person);account(b.account);return b.person+':'+b.account}
const blocked=(p,a)=>state.blocked.some(x=>x.person===p&&x.account===a);
const hasLogin=(p,a)=>state.events.some(e=>e.person===p&&e.account===a);
function latest(a){return state.events.filter(e=>e.account===a).sort((x,y)=>x.time.localeCompare(y.time)||x.id.localeCompare(y.id)).at(-1)?.person}
function activeManualPairs(){
  return state.manualBindings.filter(reportModel.isBound).flatMap(r=>{
    const customer=state.people.find(p=>reportModel.sameCustomer(p,r));
    return customer&&r.customerId?[{id:r.id,person:customer.id,account:r.customerId,time:r.boundAt,reason:r.bindingRemark}]:[];
  });
}
function relations(){const bindings=activeManualPairs();const keys=new Set([...state.events,...bindings].map(e=>e.person+':'+e.account));return [...keys].map(key=>{const [p,a]=key.split(':'),logs=state.events.filter(e=>e.person===p&&e.account===a).sort((x,y)=>x.time.localeCompare(y.time)||x.id.localeCompare(y.id)),binding=bindings.find(b=>b.person===p&&b.account===a),current=latest(a)===p;return {person:p,account:a,code:account(a).code,company:account(a).company,unionid:person(p).unionid,login:logs.length>0,manual:!!binding,blocked:blocked(p,a),count:logs.length,first:logs[0]?.time||null,last:logs.at(-1)?.time||null,current,binding:binding||null}})}
function stateForClient(headers){
  if(headers['x-demo-revision']===String(state.revision))return {revision:state.revision};
  return view(headers['x-demo-view']==='mobile');
}
function view(mobile=false){
  const userIndex=new Map(state.directory.users.map((user,index)=>[user.id,index]));
  // Reuse known contact roles for the same EC account. Older samples only store them in task snapshots.
  const roles=new Map();
  for(const task of state.reporting.tasks)for(const company of task.ledger?.companies||[]){
    for(const u of company.users)if(u.role&&u.unionid)for(const accountId of u.customerIds||[]){
      const key=JSON.stringify([company.id,accountId,u.unionid]);
      if(!roles.has(key))roles.set(key,u.role);
    }
  }
  const users=state.directory.users.map(user=>{
    const i=userIndex.get(user.sourceUserId)??userIndex.get(user.id);
    const role=roles.get(JSON.stringify([user.companyId,user.customerId,user.unionid]))||demoContactRoles[i%demoContactRoles.length];
    return {role,customerCategory:demoCustomerCategories[i%demoCustomerCategories.length],
      customerType:demoCustomerTypes[i%demoCustomerTypes.length],
      customerChannel:demoCustomerChannels[Math.floor(i/3)%demoCustomerChannels.length],...user};
  });
  // The phone never displays historical task ledgers, sales pickers or the admin relationship list.
  const people=state.people;
  if(mobile){
    const {revision,config,events,blocked,accounts,accountDataSync}=state;
    const bindings=activeManualPairs();
    return {revision,config,events,bindings,blocked,people,accounts,accountDataSync,fieldDefinitions,
      bindingSalesUsers,currentSales:demoSalesUser,reporting:{companies:state.reporting.companies},
      directory:{users,records:state.directory.records},accountProfiles:accountLeadProfiles(users)};
  }
  const records=state.directory.records.map(r=>{
    // Only the predefined automatic login fixtures have a known example time without a write event.
    const sampleTime=automaticLoginExamples[r.id]&&r.bindingStatus==='automatic'?'2026-11-11T10:20:00+08:00':null;
    return {...r,suggestedCustomer:suggestedCustomer(r,users[userIndex.get(r.id)]),boundAt:r.boundAt||(reportModel.isBound(r)?r.bindingUpdatedAt||r.modifiedAt||sampleTime:null)};
  });
  return {...state,bindings:activeManualPairs(),directory:{...state.directory,users,records},currentSales:demoSalesUser,bindingSalesUsers,customerLinks:wecomCustomerLinks(),relations:relations(),fieldDefinitions,accountProfiles:accountLeadProfiles(users),
    accounts:state.accounts.map(a=>({...a,lastPerson:latest(a.id),loginPeople:[...new Set(state.events.filter(e=>e.account===a.id).map(e=>e.person))]}))};
}

function preview(b){if(!['short','long'].includes(b.mode))fail('请选择短期或长期圈选');const input=text(b.codes,30000);const normalized=input.replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>!/^\s*"?(?:customer[ _]?code|code)"?\s*$/i.test(line)).join('\n');const codes=[...new Set(normalized.split(/[\s,，;；]+/).map(s=>s.trim().replace(/^"|"$/g,'')).filter(Boolean))];if(!codes.length)fail('请至少提供一个客户编码');if(codes.length>1000)fail('演示最多支持1000个编码');const exceptions=[],hits=new Map(),mapped=[];for(const code of codes){const matches=state.accounts.filter(a=>a.code===code);if(!matches.length){exceptions.push({code,reason:'未找到编码对应的EC账号'});continue}for(const a of matches){mapped.push({code,account:a.id,company:a.company});const ps=b.mode==='short'?[latest(a.id)].filter(Boolean):[...new Set(state.events.filter(e=>e.account===a.id).map(e=>e.person))];for(const m of activeManualPairs())if(m.account===a.id&&!ps.includes(m.person))ps.push(m.person);if(!ps.length)exceptions.push({code,account:a.id,reason:'没有可匹配的客户'});for(const id of ps){const p=person(id);if(blocked(id,a.id)){exceptions.push({code,account:a.id,person:id,reason:'账号关系已停用'});continue}if(!p.reachable){exceptions.push({code,account:a.id,person:id,reason:'企微好友不可触达'});continue}if(!hits.has(id))hits.set(id,{person:id,name:p.name,externalId:p.externalId,sender:p.sender,accounts:[],codes:[]});const hit=hits.get(id);if(!hit.accounts.includes(a.id))hit.accounts.push(a.id);if(!hit.codes.includes(code))hit.codes.push(code)}}}
 const result={id:crypto.randomUUID(),revision:state.revision,time:new Date().toISOString(),mode:b.mode,codes,mapped,candidates:[...hits.values()],exceptions};snapshots.set(result.id,result);if(snapshots.size>100)snapshots.delete(snapshots.keys().next().value);return result}
function action(b){const actor=b.actor;
 if(['search-companies','company-people'].includes(b.action))return companyDirectory(b);
 if(['bind-manual','bind-login','bind','link-lead'].includes(b.action)&&actor!=='企微销售')fail('请在企微侧边栏或绑定关系的对应记录中操作',403);
 if(['unbind-manual','unbind-login','unbind','unlink-lead'].includes(b.action)&&actor==='企微销售')fail('请在后台解除绑定',403);
 if(b.action==='profile-tags'){
  const customer=person(b.person);
  if(b.revision!==state.revision)fail('客户资料已更新，请重新打开标签编辑',409);
  if(!Array.isArray(b.tags)||b.tags.length>12||b.tags.some(tag=>typeof tag!=='string'||!tag.trim()||tag.trim().length>128))fail('最多12个标签，每个标签1至128个字');
  customer.tags=[...new Set(b.tags.map(tag=>tag.trim()))];commit('更新客户标签',customer.id,'保存致趣标签',actor);
}else if(['bind-customer','admin-bind','bind-row','rebind-login'].includes(b.action)){
  if(!['销售主管','IT Admin'].includes(actor))fail('仅销售主管和IT Admin可在后台绑定',403);
  const r=state.directory.records.find(r=>r.id===b.id),user=state.directory.users.find(u=>u.id===b.id);
  if(!r||!user?.customerId)fail('账号记录不存在',404);
  if(reportModel.isBound(r))fail(reportModel.duplicateMessage,409);
  if(b.bindingVersion!==r.bindingVersion)fail('记录有变更，请刷新后重试',409);
  if(b.action==='rebind-login'&&!r.unboundAt)fail('该记录尚未解绑');
  const links=wecomCustomerLinks();
  let selected;
  if(b.action==='bind-customer'){
    selected=links.find(c=>c.key===b.contactKey);
  }else{
    const previous=b.action==='admin-bind'?person(b.person):suggestedCustomer(r,user);
    selected=links.find(c=>reportModel.sameCustomer(c,previous)&&c.salesUserId===b.salesUserId);
  }
  if(!selected||!selected.active)fail('客户与添加人的关系不可用，请重新选择企微客户。',409);
  const sales=bindingSalesUsers.find(m=>m.userId===selected.salesUserId&&m.active);
  if(!sales)fail('添加人未激活，请重新选择企微客户。',409);
  const saved=createManualBinding(user,selected,sales,actor);
  commit(r.unboundAt?'重新绑定':'后台人工绑定',saved.id,'企微客户 '+selected.name+'，添加人 '+sales.userName,actor);
}else if(['bind-manual','unbind-manual','bind-login','unbind-login'].includes(b.action)){
  const record=state.directory.records.find(r=>r.id===b.id);
  if(!record)fail('绑定关系记录不存在',404);
  const checkVersion=()=>{if(b.bindingVersion!==record.bindingVersion)fail('绑定状态已更新，请刷新后重试',409);};
  if(['bind-manual','bind-login'].includes(b.action)){
    const binding=b.binding,customer=person(b.person),sales=sessionSales(b.sessionSalesId);
    const user=state.directory.users.find(u=>u.id===b.id),company=state.reporting.companies.find(c=>c.id===user?.companyId);
    if(!canQueryCompany(company,b.person,sales))fail(companyAccessMessage,403);
    if(b.action==='bind-login'&&(!binding||Object.keys(binding).length!==4||binding.bindingStatus!=='manual'||binding.salesUserId!==sales.userId||binding.salesUserName!==sales.userName||binding.unionid!==customer.unionid))fail('请使用当前企微客户及销售身份关联');
    if(bindingForCustomer(customer,user.customerId))fail(reportModel.duplicateMessage,409);
    checkVersion();
    const saved=createManualBinding(user,customer,sales,actor,b.remark);
    commit('关联尊享购绑定关系',saved.id,'新增客户与账号的人工关联',actor);
    return view();
  }else{
    if(!['后台管理员','销售主管','IT Admin'].includes(actor))fail('仅后台管理员可解除绑定',403);
    if(record.bindingStatus==='automatic')fail('自动关联记录不能人工解绑',409);
    checkVersion();if(!reportModel.isBound(record))return view();
    releaseManualBinding(record,actor);
  }
  commit('解绑尊享购绑定关系',record.id,'更新当前企微客户与EC账号的关联',actor);
 }else if(['link-lead','unlink-lead','bind','unbind'].includes(b.action)){
   fail('请通过「绑定关系」操作人工关联，EC 登录映射只读。',409);
 }
 else if(b.action==='block'||b.action==='restore'){pair(b);const reason=text(b.reason);if(!hasLogin(b.person,b.account)&&!activeManualPairs().some(x=>x.person===b.person&&x.account===b.account))fail('没有可操作的关系');state.blocked=state.blocked.filter(x=>!(x.person===b.person&&x.account===b.account));if(b.action==='block')state.blocked.push({person:b.person,account:b.account,reason,time:new Date().toISOString()});commit(b.action==='block'?'停用账号关系':'恢复账号关系',`${b.person} ↔ ${b.account}`,reason,actor)}
 else if(b.action==='login'){receiveEcLogin(b);}
 else if(b.action==='field-config'){
  if(actor==='企微销售')fail('仅后台管理员可修改字段设置',403);
  if(b.revision!==state.revision)fail('数据已更新，请点击「取消修改」载入最新设置后重试',409);
  const valid=new Set(fieldDefinitions.map(f=>f.key));
  if(!Array.isArray(b.fields)||b.fields.some(key=>typeof key!=='string'||!valid.has(key)))fail('只能选择市场线索中已有的字段，不支持新增自定义字段');
  state.config.fields=[...new Set(b.fields)];commit('保存账号资料字段设置','企微侧边栏',`显示${state.config.fields.length}个市场线索字段`,actor);
 }
 else if(b.action==='config'){if(b.revision!==state.revision)fail('配置已发生变化，请刷新后重新保存',409);const c=b.config;if(!c||!['short','long'].includes(c.phase)||!c.cards||!Array.isArray(c.fields))fail('配置格式无效');const name=text(c.objectName,30);if(c.customerIdIdentity!==false)fail('CustomerID不能参与自然人身份归并');const valid=new Set(fieldDefinitions.map(f=>f.key));if(c.fields.some(k=>!valid.has(k)))fail('只能选择市场线索中已有的字段');for(const key of ['market','manual','history','sf'])if(typeof c.cards[key]!=='boolean')fail('卡片开关无效');state.config={phase:c.phase,objectName:name,customerIdIdentity:false,cards:{market:c.cards.market,manual:c.cards.manual,history:c.cards.history,sf:c.cards.sf},fields:[...new Set(c.fields)]};commit('保存360展示配置',name,`阶段：${c.phase==='short'?'短期':'长期'}；启用${c.fields.length}个字段`,actor)}
 else if(b.action==='reachability'){const p=person(b.person);if(typeof b.reachable!=='boolean')fail('好友状态无效');p.reachable=b.reachable;commit('修改演示好友状态',p.name,b.reachable?'企微关系有效':'企微好友不可触达',actor)}
 else if(b.action==='task'){const existing=state.tasks.find(t=>t.snapshotId===b.snapshotId);if(existing)return {...view(),createdTask:existing};const snap=snapshots.get(b.snapshotId);if(!snap)fail('预览已失效，请重新生成',409);if(snap.revision!==state.revision)fail('关系或配置已更新，请重新生成名单',409);if(!Array.isArray(b.people)||!b.people.length)fail('请至少选择一位好友');const targets=[...new Set(b.people)];if(targets.some(id=>!snap.candidates.some(p=>p.person===id)))fail('名单包含预览之外的好友');const task={id:'DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(),snapshotId:snap.id,name:text(b.name,80),message:text(b.message,1000),mode:snap.mode,time:new Date().toISOString(),targets:snap.candidates.filter(p=>targets.includes(p.person)).map(p=>reportModel.snapshotTarget(p,state)),reportVersion:1,snapshotAt:new Date().toISOString(),status:'模拟完成',codes:snap.codes};state.tasks.unshift(task);commit('创建演示群发任务',task.id,`${targets.length}位好友，仅模拟，不发送消息`,actor);return {...view(),createdTask:task}}
 else if(b.action==='reset'){const oldRevision=state.revision;state=initialState();prepareDirectory();prepareSalesCompanyCustomers();prepareLoginBindings();prepareProfileExamples();prepareAssociationExamples();prepareAutomaticLeadIds();prepareAccountFields();prepareMeetingRevision();prepareIdentityExamples();prepareBindingSources();reportModel.prepareMeetingReports(state.reporting);state.revision=oldRevision;snapshots.clear();commit('重置演示数据','全局','恢复两版全部公司、人员、关联状态及失败重试示例',actor)}else fail('不支持的操作');return view()}

  // GitHub projects share one origin's small localStorage quota; keep this demo in its own database.
  function storedState(mode,value){
    return new Promise((resolve,reject)=>{
      const error=()=>{const e=Error('浏览器未能读取或保存演示数据，请允许此网站存储后重试');e.status=503;reject(e);};
      let open;
      try{open=indexedDB.open('sinodis.integrated-demo',1);}catch{return error();}
      open.onupgradeneeded=()=>open.result.createObjectStore('state');
      open.onerror=error;open.onblocked=error;
      open.onsuccess=()=>{
        const db=open.result;
        let tx,request;
        try{tx=db.transaction('state',mode);const store=tx.objectStore('state');request=mode==='readonly'?store.get(storageKey):store.put(value,storageKey);}
        catch{db.close();return error();}
        tx.oncomplete=()=>{db.close();resolve(request.result);};
        tx.onabort=()=>{db.close();error();};
        tx.onerror=()=>{}; // The abort handler reports failed writes; never acknowledge an uncommitted action.
      };
    });
  }
  async function loadState(){
    const stored=await storedState('readonly');
    let saved;
    if(!stored){
      try{saved=localStorage.getItem(storageKey);}catch{fail('浏览器无法读取演示数据，请允许网站存储后重试',503);}
    }
    try{state=stored||(saved?JSON.parse(saved):initialState());}catch{fail('已保存的演示数据无法读取，请联系维护人员恢复，原记录已保留',503);}
    if(!state||state.schema!==1||!state.reporting||!state.config)fail('演示数据版本不兼容，请联系维护人员恢复，原记录已保留',503);
    let legacySaved=null;
    if(!state.directory?.legacyVersion){
      try{legacySaved=JSON.parse(localStorage.getItem('xinuo.sales-relation-demo.v1'));}catch{/* Invalid old data falls back to the original samples. */}
    }
    if(state.bindingSourceVersion)refreshBindingView();
    const mobileChanged=prepareMobileExamples();
    const mobileLoginsChanged=prepareMobileLoginExamples();
    const directoryChanged=prepareDirectory(legacySaved);
    const salesRelationsChanged=prepareSalesCompanyCustomers();
    const reportingChanged=reportModel.prepareCompanyDetails(state.reporting);
    const profileChanged=prepareProfileExamples();
    const loginBindingsChanged=prepareLoginBindings();
    const associationChanged=prepareAssociationExamples();
    const automaticLeadsChanged=prepareAutomaticLeadIds();
    const accountFieldsChanged=prepareAccountFields();
    const meetingChanged=prepareMeetingRevision();
    const identityChanged=prepareIdentityExamples();
    const sourcesChanged=prepareBindingSources();
    const ledgerChanged=reportModel.saveLedgers(state.reporting,state.directory.records);
    const meetingReportsChanged=reportModel.prepareMeetingReports(state.reporting);
    if(ledgerChanged||reportingChanged||meetingReportsChanged)state.revision++;
    dirty=sourcesChanged||ledgerChanged||identityChanged||meetingChanged||meetingReportsChanged||salesRelationsChanged||accountFieldsChanged||automaticLeadsChanged||loginBindingsChanged||associationChanged||profileChanged||reportingChanged||directoryChanged||mobileChanged||mobileLoginsChanged||!stored;
  }
  function commit(action,target,reason,actor='后台管理员'){
    state.revision++;
    state.audit.unshift({id:crypto.randomUUID(),time:new Date().toISOString(),actor,action,target,reason:reason||''});
    dirty=true;
  }
  function response(value,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8'}});}
  async function request(path,options){
    dirty=false;
    let result,status=200;
    try{
      await loadState();
      const method=(options.method||'GET').toUpperCase();
      if(path==='/api/state'&&method==='GET')result=stateForClient(Object.fromEntries(new Headers(options.headers)));
      else{
      if(method!=='POST'||!['/api/actions','/api/preview'].includes(path))fail('不支持的请求',405);
      if(!new Headers(options.headers).get('content-type')?.startsWith('application/json'))fail('仅支持JSON请求',415);
      if(typeof options.body!=='string')fail('请求格式无效');
      if(new TextEncoder().encode(options.body).length>65536)fail('请求过大',413);
      let body;try{body=JSON.parse(options.body);}catch{fail('请求格式无效');}
      if(!body||typeof body!=='object'||Array.isArray(body))fail('请求格式无效');
      result=path==='/api/preview'?preview(body):action(body);
      }
    }catch(error){result={error:error.status?error.message:'演示数据暂时不可用，请刷新后重试'};status=error.status||500;}
    if(dirty){
      try{await storedState('readwrite',state);}
      catch(error){return response({error:error.message},error.status||503);}
    }
    return response(result,status);
  }
  const nativeFetch=window.fetch.bind(window);
  window.fetch=function(input,options={}){
    const url=new URL(typeof input==='string'?input:input.url,location.href);
    if(url.origin!==location.origin||!['/api/state','/api/actions','/api/preview'].includes(url.pathname))return nativeFetch(input,options);
    // Serialize changes across frames and tabs before reading the latest stored version.
    if(navigator.locks)return navigator.locks.request(storageKey,()=>request(url.pathname,options));
    return Promise.resolve(response({error:'请使用新版 Chrome、Edge 或 Safari 打开演示。'},503));
  };
})();
