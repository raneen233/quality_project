import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat-u1')
    K.clearSession()
    K.openLogin()
    K.submitLogin('nobody.unknown@test.com', K.PASSWORD)
    K.expectError(K.MSG_NOT_FOUND)
    K.shot('S2-KAT-04')
} finally {
    K.stop()
}
