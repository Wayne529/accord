export interface RegionCity {
  name: string;
  lat: number;
  lon: number;
  tzOffset?: number;
  districts?: string[];
}

export interface RegionProvince {
  name: string;
  cities: RegionCity[];
}

/**
 * 全国 34 省级行政区（含全部主要地级市/自治州及重点市辖区县）+ 海外主要城市经纬度库
 * 供「紫微斗数（真太阳时）」与「十二星座（上升星座经纬度）」共用省/市/区三级联动选择。
 */
export const CHINA_REGIONS: RegionProvince[] = [
  {
    name: '北京市',
    cities: [
      {
        name: '北京市',
        lat: 39.9,
        lon: 116.4,
        districts: ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '通州区', '顺义区', '昌平区', '大兴区', '房山区', '门头沟区', '怀柔区', '平谷区', '密云区', '延庆区'],
      },
    ],
  },
  {
    name: '上海市',
    cities: [
      {
        name: '上海市',
        lat: 31.23,
        lon: 121.47,
        districts: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '浦东新区', '闵行区', '宝山区', '嘉定区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
      },
    ],
  },
  {
    name: '天津市',
    cities: [
      {
        name: '天津市',
        lat: 39.13,
        lon: 117.2,
        districts: ['和平区', '河东区', '河西区', '南开区', '河北区', '红桥区', '滨海新区', '东丽区', '西青区', '津南区', '北辰区', '武清区', '宝坻区', '宁河区', '静海区', '蓟州区'],
      },
    ],
  },
  {
    name: '重庆市',
    cities: [
      {
        name: '重庆市',
        lat: 29.56,
        lon: 106.55,
        districts: ['渝中区', '江北区', '南岸区', '沙坪坝区', '九龙坡区', '渝北区', '巴南区', '北碚区', '万州区', '涪陵区', '永川区', '合川区', '江津区', '璧山区'],
      },
    ],
  },
  {
    name: '广东省',
    cities: [
      { name: '广州市', lat: 23.13, lon: 113.26, districts: ['天河区', '越秀区', '海珠区', '荔湾区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '增城区', '从化区'] },
      { name: '深圳市', lat: 22.54, lon: 114.06, districts: ['福田区', '南山区', '罗湖区', '宝安区', '龙岗区', '龙华区', '盐田区', '坪山区', '光明区', '大鹏新区'] },
      { name: '珠海市', lat: 22.27, lon: 113.58, districts: ['香洲区', '斗门区', '金湾区'] },
      { name: '佛山市', lat: 23.02, lon: 113.12, districts: ['禅城区', '南海区', '顺德区', '三水区', '高明区'] },
      { name: '东莞市', lat: 23.02, lon: 113.75, districts: ['南城街道', '东城街道', '莞城街道', '万江街道', '松山湖', '虎门镇', '长安镇'] },
      { name: '中山市', lat: 22.52, lon: 113.39 },
      { name: '惠州市', lat: 23.11, lon: 114.42, districts: ['惠城区', '惠阳区', '博罗县', '惠东县'] },
      { name: '汕头市', lat: 23.35, lon: 116.68, districts: ['金平区', '龙湖区', '澄海区', '潮阳区', '潮南区', '濠江区'] },
      { name: '江门市', lat: 22.58, lon: 113.08 },
      { name: '湛江市', lat: 21.27, lon: 110.36 },
      { name: '茂名市', lat: 21.66, lon: 110.92 },
      { name: '肇庆市', lat: 23.05, lon: 112.46 },
      { name: '韶关市', lat: 24.81, lon: 113.6 },
      { name: '梅州市', lat: 24.29, lon: 116.12 },
      { name: '清远市', lat: 23.68, lon: 113.06 },
      { name: '潮州市', lat: 23.66, lon: 116.62 },
      { name: '揭阳市', lat: 23.55, lon: 116.37 },
      { name: '阳江市', lat: 21.86, lon: 111.98 },
      { name: '河源市', lat: 23.74, lon: 114.7 },
      { name: '汕尾市', lat: 22.79, lon: 115.37 },
      { name: '云浮市', lat: 22.92, lon: 112.04 },
    ],
  },
  {
    name: '浙江省',
    cities: [
      { name: '杭州市', lat: 30.27, lon: 120.15, districts: ['上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '临平区', '钱塘区', '富阳区', '临安区'] },
      { name: '宁波市', lat: 29.87, lon: 121.55, districts: ['海曙区', '江北区', '鄞州区', '北仑区', '镇海区', '奉化区', '余姚市', '慈溪市'] },
      { name: '温州市', lat: 28.0, lon: 120.7, districts: ['鹿城区', '龙湾区', '瓯海区', '瑞安市', '乐清市'] },
      { name: '嘉兴市', lat: 30.75, lon: 120.75 },
      { name: '湖州市', lat: 30.89, lon: 120.09 },
      { name: '绍兴市', lat: 30.0, lon: 120.58 },
      { name: '金华市', lat: 29.08, lon: 119.65, districts: ['婺城区', '金东区', '义乌市', '东阳市', '永康市'] },
      { name: '衢州市', lat: 28.94, lon: 118.87 },
      { name: '舟山市', lat: 30.0, lon: 122.2 },
      { name: '台州市', lat: 28.66, lon: 121.42 },
      { name: '丽水市', lat: 28.47, lon: 119.92 },
    ],
  },
  {
    name: '江苏省',
    cities: [
      { name: '南京市', lat: 32.06, lon: 118.8, districts: ['玄武区', '秦淮区', '建邺区', '鼓楼区', '栖霞区', '雨花台区', '江宁区', '浦口区', '六合区'] },
      { name: '苏州市', lat: 31.3, lon: 120.58, districts: ['姑苏区', '工业园区', '高新区', '吴中区', '相城区', '吴江区', '昆山市', '常熟市', '张家港市', '太仓市'] },
      { name: '无锡市', lat: 31.49, lon: 120.31, districts: ['梁溪区', '滨湖区', '锡山区', '惠山区', '新吴区', '江阴市', '宜兴市'] },
      { name: '常州市', lat: 31.81, lon: 119.97 },
      { name: '南通市', lat: 31.98, lon: 120.89 },
      { name: '扬州市', lat: 32.39, lon: 119.41 },
      { name: '镇江市', lat: 32.19, lon: 119.43 },
      { name: '泰州市', lat: 32.46, lon: 119.92 },
      { name: '徐州市', lat: 34.2, lon: 117.28 },
      { name: '连云港市', lat: 34.6, lon: 119.22 },
      { name: '淮安市', lat: 33.61, lon: 119.01 },
      { name: '盐城市', lat: 33.35, lon: 120.16 },
      { name: '宿迁市', lat: 33.96, lon: 118.28 },
    ],
  },
  {
    name: '四川省',
    cities: [
      { name: '成都市', lat: 30.57, lon: 104.07, districts: ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '高新区', '天府新区', '龙泉驿区', '双流区', '温江区', '郫都区', '新都区'] },
      { name: '绵阳市', lat: 31.47, lon: 104.68 },
      { name: '德阳市', lat: 31.13, lon: 104.4 },
      { name: '宜宾市', lat: 28.75, lon: 104.64 },
      { name: '泸州市', lat: 28.87, lon: 105.44 },
      { name: '南充市', lat: 30.84, lon: 106.11 },
      { name: '乐山市', lat: 29.55, lon: 103.77 },
      { name: '自贡市', lat: 29.34, lon: 104.78 },
      { name: '攀枝花市', lat: 26.58, lon: 101.72 },
      { name: '达州市', lat: 31.21, lon: 107.47 },
      { name: '眉山市', lat: 30.08, lon: 103.85 },
      { name: '内江市', lat: 29.58, lon: 105.06 },
      { name: '遂宁市', lat: 30.53, lon: 105.59 },
      { name: '广元市', lat: 32.44, lon: 105.84 },
      { name: '资阳市', lat: 30.13, lon: 104.63 },
      { name: '雅安市', lat: 29.98, lon: 103.0 },
      { name: '凉山州', lat: 27.88, lon: 102.27 },
      { name: '甘孜州', lat: 30.05, lon: 101.96 },
      { name: '阿坝州', lat: 31.9, lon: 102.22 },
    ],
  },
  {
    name: '湖北省',
    cities: [
      { name: '武汉市', lat: 30.59, lon: 114.3, districts: ['武昌区', '洪山区', '江汉区', '江岸区', '硚口区', '汉阳区', '青山区', '东西湖区', '江夏区', '东湖高新区'] },
      { name: '宜昌市', lat: 30.69, lon: 111.29 },
      { name: '襄阳市', lat: 32.01, lon: 112.12 },
      { name: '荆州市', lat: 30.33, lon: 112.24 },
      { name: '黄石市', lat: 30.2, lon: 115.04 },
      { name: '十堰市', lat: 32.63, lon: 110.8 },
      { name: '孝感市', lat: 30.93, lon: 113.92 },
      { name: '荆门市', lat: 31.04, lon: 112.2 },
      { name: '黄冈市', lat: 30.45, lon: 114.87 },
      { name: '咸宁市', lat: 29.84, lon: 114.32 },
      { name: '恩施州', lat: 30.27, lon: 109.49 },
    ],
  },
  {
    name: '湖南省',
    cities: [
      { name: '长沙市', lat: 28.23, lon: 112.94, districts: ['芙蓉区', '天心区', '岳麓区', '开福区', '雨花区', '望城区', '长沙县', '浏阳市', '宁乡市'] },
      { name: '株洲市', lat: 27.83, lon: 113.13 },
      { name: '湘潭市', lat: 27.83, lon: 112.94 },
      { name: '衡阳市', lat: 26.89, lon: 112.57 },
      { name: '岳阳市', lat: 29.36, lon: 113.13 },
      { name: '常德市', lat: 29.03, lon: 111.7 },
      { name: '郴州市', lat: 25.77, lon: 113.01 },
      { name: '邵阳市', lat: 27.24, lon: 111.47 },
      { name: '益阳市', lat: 28.55, lon: 112.36 },
      { name: '永州市', lat: 26.42, lon: 111.61 },
      { name: '怀化市', lat: 27.57, lon: 110.0 },
      { name: '娄底市', lat: 27.7, lon: 112.0 },
      { name: '张家界市', lat: 29.12, lon: 110.48 },
      { name: '湘西州', lat: 28.31, lon: 109.74 },
    ],
  },
  {
    name: '山东省',
    cities: [
      { name: '济南市', lat: 36.65, lon: 117.0, districts: ['历下区', '市中区', '槐荫区', '天桥区', '历城区', '长清区', '章丘区'] },
      { name: '青岛市', lat: 36.07, lon: 120.38, districts: ['市南区', '市北区', '崂山区', '李沧区', '黄岛区', '城阳区', '即墨区'] },
      { name: '烟台市', lat: 37.46, lon: 121.45 },
      { name: '威海市', lat: 37.51, lon: 122.12 },
      { name: '潍坊市', lat: 36.71, lon: 119.16 },
      { name: '淄博市', lat: 36.81, lon: 118.05 },
      { name: '临沂市', lat: 35.1, lon: 118.36 },
      { name: '济宁市', lat: 35.41, lon: 116.59 },
      { name: '泰安市', lat: 36.2, lon: 117.09 },
      { name: '东营市', lat: 37.43, lon: 118.67 },
      { name: '日照市', lat: 35.42, lon: 119.53 },
      { name: '德州市', lat: 37.44, lon: 116.36 },
      { name: '聊城市', lat: 36.46, lon: 115.99 },
      { name: '滨州市', lat: 37.38, lon: 117.97 },
      { name: '菏泽市', lat: 35.23, lon: 115.48 },
      { name: '枣庄市', lat: 34.81, lon: 117.32 },
    ],
  },
  {
    name: '河南省',
    cities: [
      { name: '郑州市', lat: 34.75, lon: 113.62, districts: ['金水区', '中原区', '二七区', '管城回族区', '惠济区', '郑东新区', '高新区'] },
      { name: '洛阳市', lat: 34.62, lon: 112.45 },
      { name: '开封市', lat: 34.8, lon: 114.31 },
      { name: '新乡市', lat: 35.3, lon: 113.93 },
      { name: '南阳市', lat: 32.99, lon: 112.53 },
      { name: '许昌市', lat: 34.04, lon: 113.85 },
      { name: '安阳市', lat: 36.1, lon: 114.39 },
      { name: '平顶山市', lat: 33.77, lon: 113.19 },
      { name: '商丘市', lat: 34.41, lon: 115.66 },
      { name: '信阳市', lat: 32.15, lon: 114.09 },
      { name: '周口市', lat: 33.63, lon: 114.7 },
      { name: '驻马店市', lat: 33.01, lon: 114.02 },
      { name: '焦作市', lat: 35.22, lon: 113.24 },
      { name: '濮阳市', lat: 35.76, lon: 115.03 },
      { name: '漯河市', lat: 33.58, lon: 114.02 },
      { name: '三门峡市', lat: 34.77, lon: 111.2 },
    ],
  },
  {
    name: '福建省',
    cities: [
      { name: '福州市', lat: 26.07, lon: 119.3, districts: ['鼓楼区', '台江区', '仓山区', '晋安区', '马尾区', '长乐区'] },
      { name: '厦门市', lat: 24.48, lon: 118.09, districts: ['思明区', '湖里区', '集美区', '海沧区', '同安区', '翔安区'] },
      { name: '泉州市', lat: 24.87, lon: 118.68, districts: ['丰泽区', '鲤城区', '晋江市', '石狮市', '南安市'] },
      { name: '漳州市', lat: 24.51, lon: 117.65 },
      { name: '莆田市', lat: 25.45, lon: 119.01 },
      { name: '宁德市', lat: 26.67, lon: 119.55 },
      { name: '龙岩市', lat: 25.08, lon: 117.02 },
      { name: '三明市', lat: 26.26, lon: 117.64 },
      { name: '南平市', lat: 26.64, lon: 118.18 },
    ],
  },
  {
    name: '陕西省',
    cities: [
      { name: '西安市', lat: 34.34, lon: 108.94, districts: ['雁塔区', '碑林区', '莲湖区', '新城区', '未央区', '灞桥区', '长安区', '高新区', '曲江新区'] },
      { name: '咸阳市', lat: 34.33, lon: 108.71 },
      { name: '宝鸡市', lat: 34.36, lon: 107.24 },
      { name: '渭南市', lat: 34.5, lon: 109.51 },
      { name: '汉中市', lat: 33.07, lon: 107.02 },
      { name: '榆林市', lat: 38.29, lon: 109.73 },
      { name: '延安市', lat: 36.59, lon: 109.49 },
      { name: '安康市', lat: 32.68, lon: 109.03 },
      { name: '商洛市', lat: 33.87, lon: 109.94 },
    ],
  },
  {
    name: '安徽省',
    cities: [
      { name: '合肥市', lat: 31.82, lon: 117.23, districts: ['蜀山区', '庐阳区', '包河区', '瑶海区', '滨湖新区', '高新区'] },
      { name: '芜湖市', lat: 31.35, lon: 118.43 },
      { name: '蚌埠市', lat: 32.92, lon: 117.39 },
      { name: '马鞍山市', lat: 31.67, lon: 118.51 },
      { name: '安庆市', lat: 30.54, lon: 117.06 },
      { name: '阜阳市', lat: 32.89, lon: 115.81 },
      { name: '滁州市', lat: 32.3, lon: 118.32 },
      { name: '黄山市', lat: 29.71, lon: 118.34 },
      { name: '六安市', lat: 31.74, lon: 116.52 },
      { name: '宣城市', lat: 30.94, lon: 118.76 },
    ],
  },
  {
    name: '江西省',
    cities: [
      { name: '南昌市', lat: 28.68, lon: 115.86, districts: ['东湖区', '西湖区', '红谷滩区', '青山湖区', '新建区'] },
      { name: '赣州市', lat: 25.83, lon: 114.94 },
      { name: '九江市', lat: 29.71, lon: 116.0 },
      { name: '上饶市', lat: 28.45, lon: 117.94 },
      { name: '吉安市', lat: 27.11, lon: 114.99 },
      { name: '宜春市', lat: 27.81, lon: 114.42 },
      { name: '景德镇市', lat: 29.27, lon: 117.18 },
      { name: '抚州市', lat: 27.95, lon: 116.36 },
      { name: '萍乡市', lat: 27.62, lon: 113.85 },
    ],
  },
  {
    name: '河北省',
    cities: [
      { name: '石家庄市', lat: 38.04, lon: 114.51, districts: ['长安区', '桥西区', '新华区', '裕华区', '鹿泉区'] },
      { name: '唐山市', lat: 39.63, lon: 118.18 },
      { name: '保定市', lat: 38.87, lon: 115.46 },
      { name: '廊坊市', lat: 39.54, lon: 116.68 },
      { name: '邯郸市', lat: 36.63, lon: 114.54 },
      { name: '沧州市', lat: 38.3, lon: 116.84 },
      { name: '秦皇岛市', lat: 39.94, lon: 119.6 },
      { name: '张家口市', lat: 40.82, lon: 114.89 },
      { name: '邢台市', lat: 37.07, lon: 114.5 },
      { name: '衡水市', lat: 37.74, lon: 115.67 },
      { name: '承德市', lat: 40.95, lon: 117.96 },
    ],
  },
  {
    name: '山西省',
    cities: [
      { name: '太原市', lat: 37.87, lon: 112.55, districts: ['小店区', '迎泽区', '杏花岭区', '万柏林区', '晋源区'] },
      { name: '大同市', lat: 40.08, lon: 113.3 },
      { name: '运城市', lat: 35.03, lon: 111.01 },
      { name: '临汾市', lat: 36.09, lon: 111.52 },
      { name: '长治市', lat: 36.2, lon: 113.12 },
      { name: '晋中市', lat: 37.69, lon: 112.75 },
      { name: '吕梁市', lat: 37.52, lon: 111.14 },
    ],
  },
  {
    name: '辽宁省',
    cities: [
      { name: '沈阳市', lat: 41.8, lon: 123.43, districts: ['和平区', '沈河区', '皇姑区', '大东区', '铁西区', '浑南区'] },
      { name: '大连市', lat: 38.91, lon: 121.62, districts: ['中山区', '西岗区', '沙河口区', '甘井子区', '金州区'] },
      { name: '鞍山市', lat: 41.11, lon: 122.99 },
      { name: '锦州市', lat: 41.11, lon: 121.13 },
      { name: '营口市', lat: 40.67, lon: 122.24 },
      { name: '丹东市', lat: 40.0, lon: 124.35 },
      { name: '抚顺市', lat: 41.88, lon: 123.96 },
    ],
  },
  {
    name: '吉林省',
    cities: [
      { name: '长春市', lat: 43.82, lon: 125.32, districts: ['朝阳区', '南关区', '宽城区', '二道区', '绿园区', '净月区'] },
      { name: '吉林市', lat: 43.84, lon: 126.55 },
      { name: '延边州', lat: 42.89, lon: 129.51 },
      { name: '四平市', lat: 43.17, lon: 124.35 },
      { name: '通化市', lat: 41.73, lon: 125.94 },
    ],
  },
  {
    name: '黑龙江省',
    cities: [
      { name: '哈尔滨市', lat: 45.8, lon: 126.64, districts: ['道里区', '南岗区', '道外区', '香坊区', '松北区'] },
      { name: '大庆市', lat: 46.59, lon: 125.1 },
      { name: '齐齐哈尔市', lat: 47.35, lon: 123.92 },
      { name: '牡丹江市', lat: 44.55, lon: 129.63 },
      { name: '佳木斯市', lat: 46.8, lon: 130.32 },
    ],
  },
  {
    name: '云南省',
    cities: [
      { name: '昆明市', lat: 25.04, lon: 102.83, districts: ['五华区', '盘龙区', '官渡区', '西山区', '呈贡区'] },
      { name: '大理州', lat: 25.61, lon: 100.27 },
      { name: '丽江市', lat: 26.86, lon: 100.23 },
      { name: '曲靖市', lat: 25.49, lon: 103.8 },
      { name: '玉溪市', lat: 24.35, lon: 102.55 },
      { name: '红河州', lat: 23.36, lon: 103.38 },
      { name: '西双版纳州', lat: 22.01, lon: 100.8 },
    ],
  },
  {
    name: '贵州省',
    cities: [
      { name: '贵阳市', lat: 26.65, lon: 106.63, districts: ['南明区', '云岩区', '观山湖区', '花溪区', '乌当区'] },
      { name: '遵义市', lat: 27.73, lon: 106.93 },
      { name: '毕节市', lat: 27.3, lon: 105.29 },
      { name: '六盘水市', lat: 26.59, lon: 104.83 },
      { name: '黔东南州', lat: 26.58, lon: 107.98 },
    ],
  },
  {
    name: '广西壮族自治区',
    cities: [
      { name: '南宁市', lat: 22.82, lon: 108.37, districts: ['青秀区', '兴宁区', '西乡塘区', '良庆区', '江南区'] },
      { name: '桂林市', lat: 25.27, lon: 110.29 },
      { name: '柳州市', lat: 24.33, lon: 109.42 },
      { name: '北海市', lat: 21.48, lon: 109.12 },
      { name: '玉林市', lat: 22.65, lon: 110.18 },
      { name: '梧州市', lat: 23.48, lon: 111.28 },
    ],
  },
  {
    name: '海南省',
    cities: [
      { name: '海口市', lat: 20.04, lon: 110.2, districts: ['龙华区', '美兰区', '秀英区', '琼山区'] },
      { name: '三亚市', lat: 18.25, lon: 109.51, districts: ['吉阳区', '天涯区', '海棠区', '崖州区'] },
      { name: '儋州市', lat: 19.52, lon: 109.58 },
    ],
  },
  {
    name: '内蒙古自治区',
    cities: [
      { name: '呼和浩特市', lat: 40.84, lon: 111.75 },
      { name: '包头市', lat: 40.66, lon: 109.84 },
      { name: '鄂尔多斯市', lat: 39.61, lon: 109.78 },
      { name: '赤峰市', lat: 42.26, lon: 118.89 },
      { name: '呼伦贝尔市', lat: 49.21, lon: 119.77 },
    ],
  },
  {
    name: '甘肃省',
    cities: [
      { name: '兰州市', lat: 36.06, lon: 103.83 },
      { name: '天水市', lat: 34.58, lon: 105.72 },
      { name: '酒泉市', lat: 39.73, lon: 98.49 },
      { name: '庆阳市', lat: 35.71, lon: 107.64 },
    ],
  },
  {
    name: '宁夏回族自治区',
    cities: [
      { name: '银川市', lat: 38.49, lon: 106.23 },
      { name: '吴忠市', lat: 37.99, lon: 106.2 },
    ],
  },
  {
    name: '青海省',
    cities: [
      { name: '西宁市', lat: 36.62, lon: 101.78 },
      { name: '海东市', lat: 36.5, lon: 102.1 },
    ],
  },
  {
    name: '新疆维吾尔自治区',
    cities: [
      { name: '乌鲁木齐市', lat: 43.83, lon: 87.62 },
      { name: '喀什地区', lat: 39.47, lon: 75.99 },
      { name: '伊犁州', lat: 43.92, lon: 81.32 },
      { name: '克拉玛依市', lat: 45.58, lon: 84.89 },
    ],
  },
  {
    name: '西藏自治区',
    cities: [
      { name: '拉萨市', lat: 29.65, lon: 91.13 },
      { name: '林芝市', lat: 29.65, lon: 94.36 },
      { name: '日喀则市', lat: 29.27, lon: 88.88 },
    ],
  },
  {
    name: '香港特别行政区',
    cities: [{ name: '香港', lat: 22.32, lon: 114.17, districts: ['香港岛', '九龙', '新界'] }],
  },
  {
    name: '澳门特别行政区',
    cities: [{ name: '澳门', lat: 22.2, lon: 113.54 }],
  },
  {
    name: '台湾省',
    cities: [
      { name: '台北市', lat: 25.03, lon: 121.56 },
      { name: '新北市', lat: 25.01, lon: 121.46 },
      { name: '台中市', lat: 24.15, lon: 120.67 },
      { name: '高雄市', lat: 22.63, lon: 120.3 },
      { name: '台南市', lat: 22.99, lon: 120.21 },
    ],
  },
  {
    name: '海外地区',
    cities: [
      { name: '新加坡', lat: 1.35, lon: 103.82, tzOffset: 8 },
      { name: '东京', lat: 35.68, lon: 139.69, tzOffset: 9 },
      { name: '首尔', lat: 37.57, lon: 126.98, tzOffset: 9 },
      { name: '悉尼', lat: -33.87, lon: 151.21, tzOffset: 10 },
      { name: '墨尔本', lat: -37.81, lon: 144.96, tzOffset: 10 },
      { name: '伦敦', lat: 51.51, lon: -0.13, tzOffset: 0 },
      { name: '巴黎', lat: 48.86, lon: 2.35, tzOffset: 1 },
      { name: '纽约', lat: 40.71, lon: -74.0, tzOffset: -5 },
      { name: '洛杉矶', lat: 34.05, lon: -118.24, tzOffset: -8 },
      { name: '旧金山', lat: 37.77, lon: -122.42, tzOffset: -8 },
      { name: '多伦多', lat: 43.65, lon: -79.38, tzOffset: -5 },
      { name: '温哥华', lat: 49.28, lon: -123.12, tzOffset: -8 },
    ],
  },
];

export interface BirthPlaceValue {
  province: string;
  city: string;
  district: string;
  lat: number;
  lon: number;
  tzOffset: number;
  /** 简洁显示名，如 "深圳·南山区" 或 "北京·朝阳区" */
  displayName: string;
}

export function buildDisplayName(province: string, city: string, district: string): string {
  const cleanCity = city.replace(/市$/, '');
  if (district && district !== '市区') {
    return `${cleanCity}·${district}`;
  }
  if (province === '海外地区') return city;
  return cleanCity;
}

export function getDefaultBirthPlace(): BirthPlaceValue {
  const p = CHINA_REGIONS[0];
  const c = p.cities[0];
  return {
    province: p.name,
    city: c.name,
    district: c.districts?.[0] ?? '市区',
    lat: c.lat,
    lon: c.lon,
    tzOffset: c.tzOffset ?? 8,
    displayName: buildDisplayName(p.name, c.name, c.districts?.[0] ?? '市区'),
  };
}
