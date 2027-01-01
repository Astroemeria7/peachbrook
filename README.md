# 桃溪小筑

[进入春日牧场](https://astroemeria7.github.io/peachbrook/)

[![桃溪小筑春日实景](spring.jpg)](https://astroemeria7.github.io/peachbrook/)

沿着石板路散步，过桥看花，在屋前的菜地种一茬萝卜。

## 玩法

用 WASD 或方向键移动。触屏上按住画面，往想走的方向拖动。

靠近菜地，金色方框会标出选中的地块。按 E、空格或点右下角按钮就能播种、浇水或收获。按 T 或点右上角时间，从晨光切换到黄昏、夜晚和次日清晨。浇过水的萝卜隔天就能收获，每棵卖 10 G。按 H 可隐藏或恢复界面。

这是一个单场景试玩版。天数、菜地和金币自动保存在当前浏览器里。每次重新打开会从当日清晨、屋前小路开始。

## 本地运行

在支持 WebGL 的现代浏览器中打开 index.html，或在目录内运行 `python3 -m http.server 8080` 后访问 `http://localhost:8080/`。全部脚本随项目提供，无需构建。

场景采用 Three.js r160。角色、植被和地表纹理由 art.js 绘制，农舍、光照、水面、镜头和游戏逻辑在 farm.js 中。Three.js 许可声明见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
