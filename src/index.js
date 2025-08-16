import AstroBox from "astrobox-plugin-sdk";
let uploader = AstroBox.native.regNativeFun(uploaderFun);
let onInput = AstroBox.native.regNativeFun(onInputFun);
let rssUrl;
let ui;

function isValidHttpUrl(url) {
    // 检测网址是否合法
    const pattern = /^(https?:\/\/)([\w-]+(\.[\w-]+)+)(:\d{1,5})?(\/[\w\-\.~\$&'\(\)\*\+,;=:@%\/]*)?(\?[^\s]*)?(#.*)?$/i;
    return pattern.test(url);
}

function onInputFun(params) {
    // 更新输入框的值
    if (params !== undefined) {
        ui[1].content.value.text = params;
        rssUrl = params;
        AstroBox.ui.updatePluginSettingsUI(ui);
    } else {
        ui[1].content.value.text = "";
        rssUrl = "";
        AstroBox.ui.updatePluginSettingsUI(ui);
    }
}

async function uploaderFun() {
    // 监测链接是否正确
    if (!isValidHttpUrl(rssUrl)) {
        ui[3].content.value = "请正确填写RSS链接\n注意：开头应是http或https，中文等特殊字符需要被URL编码";
        AstroBox.ui.updatePluginSettingsUI(ui);
        return;
    }

    // 上传内容
    try {
        const appList = await AstroBox.thirdpartyapp.getThirdPartyAppList();
        const app = appList.find(app => app.package_name == "com.yzl3014.simplerss");
        if (!app) {
            ui[3].content.value = "请确保手环上已安装并打开SimpleRSS，同时手环已连接到AstroBox";
            AstroBox.ui.updatePluginSettingsUI(ui);
            return;
        }
        await AstroBox.thirdpartyapp.launchQA(app, "pages/set_rss");
        await AstroBox.interconnect.sendQAICMessage(
            "com.yzl3014.simplerss",
            JSON.stringify({ rssUrl: rssUrl })
        );
        ui[3].content.value = "发送成功，请检查手环是否有文字提示，否则请重试。请在“修改RSS”页面操作。";
        AstroBox.ui.updatePluginSettingsUI(ui);
    } catch (error) {
        console.error(error);
        ui[3].content.value = error;
        AstroBox.ui.updatePluginSettingsUI(ui);
    }
}

AstroBox.lifecycle.onLoad(() => {
    ui = [
        {
            node_id: "tip1",
            visibility: true,
            disabled: false,
            content: {
                type: "Text",
                value: "输入要上传到手环的RSS链接：",
            },
        },
        {
            node_id: "urlInput",
            visibility: true,
            disabled: false,
            content: {
                type: "Input",
                value: { text: "", callback_fun_id: onInput },
            },
        },
        {
            node_id: "uploadBtn",
            visibility: true,
            disabled: false,
            content: {
                type: "Button",
                value: { primary: true, text: "上传", callback_fun_id: uploader },
            },
        },
        {
            node_id: "tip2",
            visibility: true,
            disabled: false,
            content: {
                type: "Text",
                value: "请先连接手环，再在手环上打开SimpleRSS的“修改RSS”页面。\n如果您在连接手环前打开了应用，请退出重进。",
            },
        }
    ];
    AstroBox.ui.updatePluginSettingsUI(ui);
});