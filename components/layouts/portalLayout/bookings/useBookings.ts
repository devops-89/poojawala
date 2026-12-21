"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  addComplaintAPI,
  addReviewAPI,
  cancelBookingAPI,
  getActiveBookingAPI,
  getAvailableBookingsAPI,
  resendBookingStartOtpAPI,
  respondBookingAPI,
  sendBookingStartOtpAPI,
  updateBookingStatusAPI,
  uploadCompletionProofAPI,
  verifyBookingOtpAPI,
} from "@/api/bookingControllers";
import { getPaymentLinkAPI } from "@/api/paymentControllers";
import { useLoaderStore } from "@/stores/loaderStore";
import { useSnackbarStore } from "@/stores/snackbarStore";
import { useSocketStore } from "@/stores/socketStore";
import { getBookingPurohitPayoutDisplay } from "@/utils/payoutHelper";
import { checkBookingPaymentState } from "./BookingActiveCard";
import { convertImageToWebP } from "@/utils/imageHelper";
import { formatScheduledDate, formatScheduledTime } from "@/utils/helpers";

export function useBookings() {
  const { showSnackbar } = useSnackbarStore();
  const { showLoader, hideLoader } = useLoaderStore();
  const refreshTrigger = useSocketStore((state) => state.refreshTrigger);
  const searchParams = useSearchParams();

  const statuses = ["Accepted", "Enroute", "Arrived", "Ongoing", "Completed"];

  const searchStatus = searchParams?.get("status");
  const searchTab = searchParams?.get("tab");

  const getInitialStatus = () => {
    if (searchStatus) {
      const match = statuses.find(
        (s) => s.toLowerCase() === searchStatus.toLowerCase()
      );
      if (match) return match;
    }
    return "Accepted";
  };

  const getInitialTab = () => {
    if (searchStatus) return 1;
    if (searchTab !== null && searchTab !== undefined) {
      const parsed = Number(searchTab);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  };

  const [tabValue, setTabValueState] = useState<number>(getInitialTab);
  const [isClient, setIsClient] = useState(false);
  const [activeStatus, setActiveStatusState] = useState<string>(getInitialStatus);
  const [newRequests, setNewRequests] = useState<any[]>([]);
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
  const [activePage, setActivePage] = useState(1);
  const [activeTotalPages, setActiveTotalPages] = useState(1);
  const [activeTotalCount, setActiveTotalCount] = useState(0);
  const [isFetchingBookings, setIsFetchingBookings] = useState(true);

  const setActiveStatus = (status: string) => {
    setActiveStatusState(status);
    setActivePage(1);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("status", status);
      url.searchParams.set("tab", "1");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const setTabValue = (val: number) => {
    setTabValueState(val);
    try {
      localStorage.setItem("bookingsTab", val.toString());
    } catch (e) {}
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", val.toString());
      if (val === 0) {
        url.searchParams.delete("status");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  // OTP Modal states
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpJobId, setOtpJobId] = useState<number | null>(null);
  const [otpValue, setOtpValue] = useState("");
  const [isResendingOtp, setIsResendingOtp] = useState(false);

  // Status Menu states
  const [statusMenuAnchorEl, setStatusMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [updatingJobId, setUpdatingJobId] = useState<number | null>(null);

  // Review states
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewJobId, setReviewJobId] = useState<number | null>(null);
  const [rating, setRating] = useState<number | null>(0);
  const [reviewText, setReviewText] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Complaint states
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [complaintJobId, setComplaintJobId] = useState<number | null>(null);
  const [complaintCategory, setComplaintCategory] = useState("");
  const [complaintSubject, setComplaintSubject] = useState("");
  const [complaintDescription, setComplaintDescription] = useState("");
  const [complaintFiles, setComplaintFiles] = useState<File[]>([]);
  const [isSubmittingComplaint, setIsSubmittingComplaint] = useState(false);
  const complaintFileInputRef = useRef<HTMLInputElement>(null);

  // Cancel states
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  // Proof upload states
  const [proofJobId, setProofJobId] = useState<number | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenReviewModal = (jobId: number) => {
    setReviewJobId(jobId);
    setRating(0);
    setReviewText("");
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewJobId || !rating) {
      showSnackbar("Please provide a rating", "error");
      return;
    }
    setIsSubmittingReview(true);
    try {
      await addReviewAPI(reviewJobId, rating, reviewText);
      showSnackbar("Review submitted successfully", "success");
      setReviewModalOpen(false);
      setReviewJobId(null);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to submit review", "error");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleOpenComplaintModal = (id: number) => {
    setComplaintJobId(id);
    setComplaintModalOpen(true);
  };

  const handleComplaintFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setComplaintFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
    if (complaintFileInputRef.current) complaintFileInputRef.current.value = "";
  };

  const handleRemoveComplaintFile = (indexToRemove: number) => {
    setComplaintFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmitComplaint = async () => {
    if (!complaintJobId || !complaintCategory || !complaintSubject || !complaintDescription)
      return;
    setIsSubmittingComplaint(true);
    try {
      const formData = new FormData();
      formData.append("bookingId", complaintJobId.toString());
      formData.append("category", complaintCategory);
      formData.append("subject", complaintSubject);
      formData.append("description", complaintDescription);
      for (const file of complaintFiles) {
        const webpFile = await convertImageToWebP(file);
        formData.append("evidence", webpFile);
      }

      await addComplaintAPI(formData);
      showSnackbar("Complaint created successfully", "success");
      setComplaintModalOpen(false);
      setComplaintCategory("");
      setComplaintSubject("");
      setComplaintDescription("");
      setComplaintFiles([]);
      setComplaintJobId(null);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to submit complaint", "error");
    } finally {
      setIsSubmittingComplaint(false);
    }
  };

  const handleProofButtonClick = (jobId: number) => {
    setProofJobId(jobId);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const webpFile = await convertImageToWebP(file);
      setProofFile(webpFile);
      setProofPreview(URL.createObjectURL(webpFile));
    }
  };

  const handleUploadProof = async () => {
    if (!proofJobId || !proofFile) return;
    setIsUploadingProof(true);
    try {
      const webpFile = await convertImageToWebP(proofFile);
      const formData = new FormData();
      formData.append("files", webpFile);
      await uploadCompletionProofAPI(proofJobId, formData);
      showSnackbar("Completion proof uploaded successfully", "success");
      setProofFile(null);
      setProofPreview(null);
      setProofJobId(null);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to upload proof", "error");
    } finally {
      setIsUploadingProof(false);
    }
  };

  const getValidTransitions = (currentStatus: string, bookingMode?: string) => {
    let mode = bookingMode;
    if (!mode && updatingJobId) {
      const target = activeBookings.find(
        (j) => (j.originalData?.id || j.id) === updatingJobId,
      );
      mode = target?.bookingMode || target?.originalData?.bookingMode;
    }
    const isOnline = (mode || "").toUpperCase() === "ONLINE";
    const status = (currentStatus || "").toUpperCase();

    if (isOnline) {
      switch (status) {
        case "ACCEPTED":
          return ["Ongoing", "Cancelled"];
        case "ONGOING":
          return ["Completed"];
        default:
          return [];
      }
    }

    switch (status) {
      case "ACCEPTED":
        return ["Enroute", "Cancelled"];
      case "ENROUTE":
        return ["Arrived", "Cancelled"];
      case "ONGOING":
        return ["Completed"];
      default:
        return [];
    }
  };

  const handleUpdateStatusClick = (event: React.MouseEvent<HTMLElement>, jobId: number) => {
    setStatusMenuAnchorEl(event.currentTarget);
    setUpdatingJobId(jobId);
  };

  const handleStatusMenuClose = () => {
    setStatusMenuAnchorEl(null);
    setUpdatingJobId(null);
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!updatingJobId) return;

    if (newStatus.toUpperCase() === "CANCELLED") {
      setCancelModalOpen(true);
      setStatusMenuAnchorEl(null);
      return;
    }

    const targetJob = activeBookings.find(
      (j) => (j.originalData?.id || j.id) === updatingJobId,
    );
    const rawData = targetJob?.originalData || targetJob;

    if (newStatus.toUpperCase() === "COMPLETED") {
      const { isFullyPaid } = checkBookingPaymentState(rawData);
      if (!isFullyPaid) {
        showSnackbar(
          "Please complete full payment (settlement) before marking job as completed.",
          "error",
        );
        setStatusMenuAnchorEl(null);
        setUpdatingJobId(null);
        return;
      }
    }

    try {
      showLoader(`Updating status to ${newStatus}...`);
      await updateBookingStatusAPI(updatingJobId, newStatus.toUpperCase());
      setActiveBookings((prev) =>
        prev.map((job) =>
          (job.originalData?.id || job.id) === updatingJobId
            ? { ...job, status: newStatus.toUpperCase() }
            : job,
        ),
      );
      setIsFetchingBookings(true);
      setActiveStatus(newStatus);
      showSnackbar(`Booking status updated to ${newStatus}`, "success");
    } catch (error: any) {
      console.error("Error updating status:", error);
      showSnackbar(
        error?.response?.data?.message || "Failed to update status",
        "error",
      );
    } finally {
      hideLoader();
    }
    handleStatusMenuClose();
  };

  const handleConfirmCancel = async () => {
    if (!updatingJobId) return;
    if (!cancelReason.trim()) {
      showSnackbar("Please provide a reason for cancellation", "error");
      return;
    }
    setIsCancelling(true);
    try {
      await cancelBookingAPI(updatingJobId, cancelReason);
      setActiveBookings((prev) =>
        prev.filter((job) => (job.originalData?.id || job.id) !== updatingJobId),
      );
      useSocketStore.getState().triggerRefresh();
      showSnackbar("Booking cancelled successfully", "success");
      setCancelModalOpen(false);
      setCancelReason("");
      setUpdatingJobId(null);
    } catch (error) {
      console.error(error);
      showSnackbar("Failed to cancel booking", "error");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    const cleaned = val.replace(/\D/g, "");
    if (!cleaned) {
      let newOtp = otpValue.split("");
      while (newOtp.length < 6) newOtp.push("");
      newOtp[index] = "";
      setOtpValue(newOtp.join(""));
      return;
    }

    if (cleaned.length > 1) {
      const pastedDigits = cleaned.slice(0, 6);
      let newOtp = otpValue.split("");
      while (newOtp.length < 6) newOtp.push("");
      for (let i = 0; i < pastedDigits.length && index + i < 6; i++) {
        newOtp[index + i] = pastedDigits[i];
      }
      const finalOtp = newOtp.join("").slice(0, 6);
      setOtpValue(finalOtp);
      const nextFocus = Math.min(5, index + pastedDigits.length - 1);
      document.getElementById(`otp-input-${nextFocus}`)?.focus();
      return;
    }

    let newOtp = otpValue.split("");
    while (newOtp.length < 6) newOtp.push("");
    newOtp[index] = cleaned.slice(-1);
    setOtpValue(newOtp.join(""));
    if (index < 5) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Backspace" && (!otpValue[index] || otpValue[index] === "") && index > 0) {
      document.getElementById(`otp-input-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedText) return;
    setOtpValue(pastedText);
    const nextFocus = Math.min(5, pastedText.length - 1);
    document.getElementById(`otp-input-${nextFocus}`)?.focus();
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length === 6 && otpJobId) {
      try {
        await verifyBookingOtpAPI(otpJobId, otpValue);
        setOtpModalOpen(false);
        setOtpValue("");
        setActiveStatus("Ongoing");
        showSnackbar("OTP verified successfully! Job started.", "success");
      } catch (e) {
        console.error(e);
        showSnackbar("Invalid OTP or failed to verify", "error");
      }
    }
  };

  const handleResendOtp = async () => {
    if (otpJobId) {
      try {
        setIsResendingOtp(true);
        await resendBookingStartOtpAPI(otpJobId);
        showSnackbar("OTP resent successfully", "success");
      } catch (e) {
        console.error(e);
        showSnackbar("Failed to resend OTP", "error");
      } finally {
        setIsResendingOtp(false);
      }
    }
  };

  const handleVerifyOtpClick = async (jobId: number) => {
    try {
      setOtpJobId(jobId);
      await sendBookingStartOtpAPI(jobId);
      setOtpModalOpen(true);
      showSnackbar("OTP sent successfully", "success");
    } catch (error) {
      console.error("Error sending OTP:", error);
      showSnackbar("Failed to send OTP to client.", "error");
    }
  };

  const handleMakePaymentClick = async (jobId: number) => {
    try {
      showLoader("Redirecting to payment...");
      const callbackUrl = typeof window !== 'undefined' ? `${window.location.origin}/partner/bookings` : "https://1pooja.com/partner/bookings";
      const res = await getPaymentLinkAPI(jobId, callbackUrl);
      if (res.success && res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      } else {
        showSnackbar(res.message || "Failed to generate payment link", "error");
        hideLoader();
      }
    } catch (error: any) {
      console.error(error);
      showSnackbar(
        error.response?.data?.message || error.message || "Error generating payment link",
        "error",
      );
      hideLoader();
    }
  };

  useEffect(() => {
    hideLoader();
    const handlePageShow = () => hideLoader();
    const handlePageHide = () => hideLoader();
    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [hideLoader]);

  useEffect(() => {
    const sParam = searchParams?.get("status");
    const tParam = searchParams?.get("tab");

    if (sParam) {
      const matched = statuses.find(
        (s) => s.toLowerCase() === sParam.toLowerCase()
      );
      if (matched) {
        setActiveStatusState(matched);
        setTabValueState(1);
        setIsClient(true);
        return;
      }
    }

    if (tParam !== null && tParam !== undefined) {
      const parsedTab = Number(tParam);
      if (!isNaN(parsedTab)) {
        setTabValueState(parsedTab);
        setIsClient(true);
        return;
      }
    }

    try {
      const savedTab = localStorage.getItem("bookingsTab");
      if (savedTab) {
        setTabValueState(Number(savedTab));
      }
    } catch (e) {}
    setIsClient(true);
  }, [searchParams]);

  const handleRespondBooking = async (
    bookingId: number | string,
    action: "ACCEPT" | "DISMISS",
  ) => {
    try {
      showLoader(action === "ACCEPT" ? "Accepting Booking..." : "Declining Booking...");
      const response = await respondBookingAPI(bookingId, action);
      if (response.success) {
        showSnackbar(
          `Booking ${action === "ACCEPT" ? "accepted" : "declined"} successfully!`,
          "success",
        );
        const store = useSocketStore.getState();
        store.triggerRefresh();
      } else {
        showSnackbar(response.message || `Failed to ${action.toLowerCase()} booking`, "error");
      }
    } catch (error: any) {
      console.error(`Error responding to booking (Action: ${action}):`, error);
      showSnackbar(error?.response?.data?.message || "Something went wrong", "error");
    } finally {
      hideLoader();
    }
  };

  useEffect(() => {
    if (!isClient) return;
    let isMounted = true;

    const fetchAvailableBookings = async () => {
      setIsFetchingBookings(true);
      try {
        const response = await getAvailableBookingsAPI("POOJA");
        if (!isMounted) return;
        if (response?.data?.bookings) {
          const getPriceDisplay = (booking: any) => getBookingPurohitPayoutDisplay(booking);

          const mappedBookings = response.data.bookings.map((booking: any) => {
            const isOnline = (booking.bookingMode || booking.service?.bookingMode || "").toUpperCase() === "ONLINE";
            return {
              id: booking.bookingNumber || booking.id,
              customer: booking.customer
                ? `${booking.customer.firstName} ${booking.customer.lastName}`.trim()
                : "Customer",
              ritual: booking.service?.name || "Pooja Service",
              date: formatScheduledDate(booking.scheduledAt),
              time: formatScheduledTime(booking.scheduledAt),
              location: booking.customerAddress?.fullAddress || (isOnline ? "Online (Video Call)" : "Address Pending"),
              distance: "N/A",
              duration: booking.service?.durationMinutes
                ? `${booking.service.durationMinutes} Mins`
                : "N/A",
              urgency: "Normal",
              price: getPriceDisplay(booking),
              plan: booking.plan,
              bookingMode: booking.bookingMode,
              originalData: booking,
            };
          });
          setNewRequests(mappedBookings);
        }
      } catch (error) {
        console.error("Error fetching available bookings:", error);
      } finally {
        if (isMounted) setIsFetchingBookings(false);
      }
    };

    const fetchActiveBookings = async () => {
      setIsFetchingBookings(true);
      try {
        const response = await getActiveBookingAPI(activeStatus, activePage, 10, "POOJA");
        if (!isMounted) return;
        if (response?.data?.bookings) {
          const getPriceDisplay = (booking: any) => getBookingPurohitPayoutDisplay(booking);

          const mappedBookings = response.data.bookings.map((booking: any) => {
            const isOnline = (booking.bookingMode || booking.service?.bookingMode || "").toUpperCase() === "ONLINE";
            return {
              id: booking.bookingNumber || booking.id,
              customer: booking.customer
                ? `${booking.customer.firstName} ${booking.customer.lastName}`.trim()
                : "Customer",
              ritual: booking.service?.name || "Pooja Service",
              date: formatScheduledDate(booking.scheduledAt),
              time: formatScheduledTime(booking.scheduledAt),
              location: booking.customerAddress?.fullAddress || (isOnline ? "Online (Video Call)" : "Address Pending"),
              distance: "N/A",
              duration: booking.service?.durationMinutes
                ? `${booking.service.durationMinutes} Mins`
                : "N/A",
              price: getPriceDisplay(booking),
              status: activeStatus.toUpperCase(),
              plan: booking.plan,
              bookingMode: booking.bookingMode,
              originalData: booking,
            };
          });
          setActiveBookings(mappedBookings);
          const totalPages = response.data.pagination?.totalPages || 1;
          const totalCount =
            response.data.pagination?.total ||
            response.data.pagination?.totalRecords ||
            response.data.pagination?.totalCount ||
            (totalPages * 10);
          setActiveTotalPages(totalPages);
          setActiveTotalCount(totalCount);
        }
      } catch (error) {
        console.error("Error fetching active bookings:", error);
      } finally {
        if (isMounted) setIsFetchingBookings(false);
      }
    };

    if (tabValue === 0) {
      fetchAvailableBookings();
    } else if (tabValue === 1) {
      fetchActiveBookings();
    }

    return () => {
      isMounted = false;
    };
  }, [tabValue, isClient, activeStatus, activePage, refreshTrigger]);

  return {
    tabValue,
    setTabValue,
    activeStatus,
    setActiveStatus,
    newRequests,
    activeBookings,
    activePage,
    setActivePage,
    activeTotalPages,
    activeTotalCount,
    isFetchingBookings,
    statuses,

    // OTP
    otpModalOpen,
    setOtpModalOpen,
    otpValue,
    isResendingOtp,
    handleOtpChange,
    handleOtpKeyDown,
    handleOtpPaste,
    handleVerifyOtp,
    handleResendOtp,
    handleVerifyOtpClick,

    // Status menu
    statusMenuAnchorEl,
    updatingJobId,
    getValidTransitions,
    handleUpdateStatusClick,
    handleStatusMenuClose,
    handleStatusChange,

    // Review
    reviewModalOpen,
    setReviewModalOpen,
    rating,
    setRating,
    reviewText,
    setReviewText,
    isSubmittingReview,
    handleOpenReviewModal,
    handleSubmitReview,

    // Complaint
    complaintModalOpen,
    setComplaintModalOpen,
    complaintCategory,
    setComplaintCategory,
    complaintSubject,
    setComplaintSubject,
    complaintDescription,
    setComplaintDescription,
    complaintFiles,
    isSubmittingComplaint,
    complaintFileInputRef,
    handleOpenComplaintModal,
    handleComplaintFileChange,
    handleRemoveComplaintFile,
    handleSubmitComplaint,

    // Cancel
    cancelModalOpen,
    setCancelModalOpen,
    cancelReason,
    setCancelReason,
    isCancelling,
    handleConfirmCancel,

    // Proof
    proofPreview,
    setProofPreview,
    setProofFile,
    isUploadingProof,
    fileInputRef,
    handleProofButtonClick,
    handleFileChange,
    handleUploadProof,

    // Payment & respond
    handleMakePaymentClick,
    handleRespondBooking,
  };
}
