import { useSelector } from "react-redux"
import { Navigate } from "react-router-dom"
import { useAdminMeQuery } from "../redux/services/auth.service"

const AdminProtected = ({ children }) => {
    const { user } = useSelector((state) => state.auth)
    const { isLoading, isError } = useAdminMeQuery(undefined, {
        skip: !user,
        refetchOnMountOrArgChange: true,
    })

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center py-5">
                <span className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Checking administrator session…</span>
                </span>
            </div>
        )
    }

    if (isError) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default AdminProtected
