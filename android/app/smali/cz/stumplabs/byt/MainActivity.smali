.class public Lcz/stumplabs/byt/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"

# The whole game is one web page stored in the app's assets; this activity only shows it full screen in a WebView.

.field private web:Landroid/webkit/WebView;

.method public constructor <init>()V
    .locals 0
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method private fullScreen()V
    .locals 2
    iget-object v0, p0, Lcz/stumplabs/byt/MainActivity;->web:Landroid/webkit/WebView;
    if-eqz v0, :done
    const/16 v1, 0x1706
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setSystemUiVisibility(I)V
    :done
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 3
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V
    invoke-virtual {p0}, Lcz/stumplabs/byt/MainActivity;->getWindow()Landroid/view/Window;
    move-result-object v0
    const/16 v1, 0x480
    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V
    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lcz/stumplabs/byt/MainActivity;->web:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v1
    const/4 v2, 0x1
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    const/4 v2, 0x0
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V
    const v1, -0x80a10
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V
    invoke-virtual {p0, v0}, Lcz/stumplabs/byt/MainActivity;->setContentView(Landroid/view/View;)V
    invoke-direct {p0}, Lcz/stumplabs/byt/MainActivity;->fullScreen()V
    const-string v1, "file:///android_asset/index.html"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    return-void
.end method

.method protected onResume()V
    .locals 1
    invoke-super {p0}, Landroid/app/Activity;->onResume()V
    iget-object v0, p0, Lcz/stumplabs/byt/MainActivity;->web:Landroid/webkit/WebView;
    if-eqz v0, :skip
    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V
    :skip
    invoke-direct {p0}, Lcz/stumplabs/byt/MainActivity;->fullScreen()V
    return-void
.end method

.method protected onPause()V
    .locals 1
    iget-object v0, p0, Lcz/stumplabs/byt/MainActivity;->web:Landroid/webkit/WebView;
    if-eqz v0, :skip
    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V
    :skip
    invoke-super {p0}, Landroid/app/Activity;->onPause()V
    return-void
.end method

.method public onWindowFocusChanged(Z)V
    .locals 0
    invoke-super {p0, p1}, Landroid/app/Activity;->onWindowFocusChanged(Z)V
    if-eqz p1, :skip
    invoke-direct {p0}, Lcz/stumplabs/byt/MainActivity;->fullScreen()V
    :skip
    return-void
.end method

.method protected onDestroy()V
    .locals 1
    iget-object v0, p0, Lcz/stumplabs/byt/MainActivity;->web:Landroid/webkit/WebView;
    if-eqz v0, :skip
    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V
    :skip
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V
    return-void
.end method
