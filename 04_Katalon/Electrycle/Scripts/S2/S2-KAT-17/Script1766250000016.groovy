import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    K.clearSession()
    // navigate by script: the alert appears while the page loads and would block a normal navigate step
    K.js("window.location.href = '/mybooking'")
    WebUI.verifyEqual(K.acceptAlerts(), K.MSG_PLEASE_LOGIN)
    K.waitEmptyMessage()
    WebUI.verifyEqual(K.cardCount(), 0)
    K.shot('S2-KAT-17')
} finally {
    K.stop()
}
