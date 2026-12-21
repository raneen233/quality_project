import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat-u1')
    K.clearSession()
    K.openLogin()
    K.submitLogin(u.email, K.PASSWORD)
    WebUI.verifyEqual(K.acceptAlerts(), K.MSG_LOGIN_OK)
    K.waitForUrl(K.BASE + '/')
    K.check(K.storage('token') != null, 'token was not saved')
    WebUI.waitForElementPresent(K.HI, 10)
    WebUI.verifyElementText(K.HI, 'Hi, ' + u.username)
    K.shot('S2-KAT-01')
} finally {
    K.stop()
}
