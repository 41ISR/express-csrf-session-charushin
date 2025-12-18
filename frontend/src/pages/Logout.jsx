import { useEffect } from "react"
import { useAuthStore } from "../store/useAuthStore"
import { useNavigate } from "react-router-dom"

const Logout = () => {
    const { clearUser, fetchCsrfToken, csrfToken, apiUrl } = useAuthStore()
    const navigate = useNavigate()

    useEffect(() => {
        const logUserOut = async () => {
            try {
                const token = csrfToken || await fetchCsrfToken()
                await fetch(`${apiUrl}/auth/logout`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "x-csrf-token": token
                    }
                })
            } catch {}
            clearUser()
            navigate("/signin")
        }
        logUserOut()
    }, [apiUrl, clearUser, csrfToken, fetchCsrfToken, navigate])

    return <></>
}

export default Logout