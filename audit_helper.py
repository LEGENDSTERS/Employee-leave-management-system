from datetime import datetime

from models import AuditLog


def create_audit_log(
    db,
    action,
    details
):

    log = AuditLog(
        action=action,
        details=details,
        created_at=str(datetime.now())
    )

    db.add(log)

    db.commit()