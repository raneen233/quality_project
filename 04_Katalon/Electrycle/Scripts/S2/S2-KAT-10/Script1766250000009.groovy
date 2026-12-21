import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat-u1')
    K.clearSession()
    K.openLogin()
    K.submitLogin(u.email, 'pass1234')
    K.expectError(K.MSG_WRONG_PW)
    K.shot('S2-KAT-10')
} finally {
    K.stop()
}
