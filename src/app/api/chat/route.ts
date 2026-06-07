import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'El mensaje es requerido.' }, { status: 400 });
    }

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;

    if (n8nWebhookUrl) {
      try {
        const response = await fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message }),
        });

        if (response.ok) {
          const data = await response.json();
          // Assume n8n returns something like { reply: string } or adjust accordingly
          const reply = data.reply || data.response || data.output || JSON.stringify(data);
          return NextResponse.json({ reply });
        } else {
          console.warn('n8n webhook returned error status:', response.status);
        }
      } catch (webhookErr) {
        console.error('Failed to connect to n8n webhook:', webhookErr);
      }
    }

    // Fallback Mock responses based on keywords in the message to make it look active
    const lowerMessage = message.toLowerCase();
    let reply = `Recibí tu consulta: "${message}". En este prototipo, esta respuesta está simulada. Una vez configurado el webhook de n8n, las respuestas provendrán del agente de IA de tu clínica.`;

    if (lowerMessage.includes('hola') || lowerMessage.includes('buenos dias') || lowerMessage.includes('buenas tardes')) {
      reply = '¡Hola! Bienvenido al asistente de MediCare CRM. ¿Cómo puedo ayudarte hoy? Recuerda que puedo responder dudas sobre citas, pacientes o derivaciones.';
    } else if (lowerMessage.includes('cita') || lowerMessage.includes('agenda') || lowerMessage.includes('horario')) {
      reply = 'Para agendar o modificar citas, puedes dirigirte al módulo "Agenda de Citas" en la barra lateral. Allí podrás filtrar por médico y validar horarios disponibles de manera interactiva.';
    } else if (lowerMessage.includes('paciente') || lowerMessage.includes('historial') || lowerMessage.includes('diagnostico')) {
      reply = 'Para gestionar la información de un paciente, utiliza el buscador en el módulo "Gestión de Pacientes". Desde su perfil individual puedes visualizar y registrar diagnósticos, recetas y notas en su historial clínico.';
    } else if (lowerMessage.includes('dolor') || lowerMessage.includes('fiebre') || lowerMessage.includes('sintoma') || lowerMessage.includes('receta')) {
      reply = 'Si experimentas síntomas graves, por favor acude a urgencias inmediatamente. A través del CRM, el médico puede registrar tu diagnóstico y generar la receta oficial en tu historial clínico.';
    }

    return NextResponse.json({ reply });
  } catch (err: any) {
    console.error('Error in chat API route:', err);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}
