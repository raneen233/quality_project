import s2.S2Keys as K
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

K.start()
try {
    Map u = K.createUser('kat11', 1)
    K.clearSession()
    K.openMyBookings(u)
    K.waitCards(1)
    WebUI.verifyEqual(WebUI.getText(K.CARD_TITLE), K.firstService().name)
    WebUI.verifyElementNotPresent(K.EMPTY, 2)
    K.shot('S2-KAT-11')
} finally {
    K.stop()
}
