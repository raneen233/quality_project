import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat-u1')
    K.clearSession()
    K.openLogin()
    K.submitLogin('', '')
    K.expectError(K.MSG_NOT_FOUND)
    K.check(K.storage('token') == null, 'a token was saved')
    K.shot('S2-KAT-07')
} finally {
    K.stop()
}
