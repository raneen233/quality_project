import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    K.clearSession()
    K.openLogin()
    K.submitLogin('admin@electrycle.com', 'Admin@1234')
    K.acceptAlerts()
    K.waitUntil('URL ending /dashboard', 10) { WebUI.getUrl().toLowerCase().endsWith('/dashboard') }
    K.check(K.storage('loggedInUser').contains('"role":"admin"'), 'role admin was not saved')
    K.shot('S2-KAT-02')
} finally {
    K.stop()
}
