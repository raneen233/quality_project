import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    K.registerUser('kat-min', 'a@b.c')   // answers 400 'Email already exists' on re-runs, which is fine
    K.clearSession()
    K.openLogin()
    K.submitLogin('a@b.c', K.PASSWORD)
    WebUI.verifyEqual(K.acceptAlerts(), K.MSG_LOGIN_OK)
    K.waitForUrl(K.BASE + '/')
    K.shot('S2-KAT-09')
} finally {
    K.stop()
}
