import s3.S3Util as U
import com.kms.katalon.core.webui.keyword.WebUiBuiltInKeywords as WebUI

// S3-KAT-15 | Admin bookings | Delete removes the row, the API no longer lists it, and it stays gone after a reload
try {
	String n1 = U.name('K15a')
	String n2 = U.name('K15b')
	String id1 = U.newBooking(n1)
	U.newBooking(n2)
	U.openFresh('/managebooking')
	U.waitShow(U.row(n1))
	WebUI.click(U.btn(n1, 'Delete'))
	WebUI.verifyElementNotPresent(U.row(n1), U.WAIT)
	U.check(U.allBookings().body.find { it._id == id1 } == null, 'the API still lists the deleted booking')
	WebUI.refresh()
	U.waitShow(U.row(n2))
	WebUI.verifyElementNotPresent(U.row(n1), 3)
	U.shot('S3-KAT-15')
} finally {
	U.closeAndCleanup()
}
